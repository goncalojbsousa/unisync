import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import { getDb } from "../../db/mongo";
import { getActiveTermId } from "../../lib/academic";
import type { RequestActor } from "../../plugins/auth.plugin";

export interface ClassMemberDto {
  id: string;
  name: string;
  email: string;
  role: string;
  isCurrentUser: boolean;
}

export interface ClassUnitSummaryDto {
  acronym: string;
  name: string;
  curricularYear: number;
  assessmentsCount: number;
  pendingCount: number;
}

export interface ClassOverviewDto {
  courseCode: string;
  courseName: string;
  curricularYear: number;
  baseClass: string;
  termLabel: string;
  delegate: ClassMemberDto | null;
  membersCount: number;
  members: ClassMemberDto[];
  units: ClassUnitSummaryDto[];
}

interface RawUserDoc {
  _id?: ObjectId | string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  courseId?: string;
  curricularYear?: number;
}

function getUserId(doc: RawUserDoc): string {
  if (typeof doc.id === "string" && doc.id) return doc.id;
  if (doc._id instanceof ObjectId) return doc._id.toHexString();
  if (typeof doc._id === "string") return doc._id;
  return "";
}

export async function getClassOverview(actor: RequestActor): Promise<ClassOverviewDto> {
  const c = getCollections();
  const db = getDb();
  const termId = await getActiveTermId();

  const [term, myEnrollments, allCourses] = await Promise.all([
    c.academicTerms.findOne({ _id: termId }),
    c.enrollments.find({ userId: actor.id, academicTermId: termId }).toArray(),
    c.courses.find({}).toArray(),
  ]);

  const baseClass = myEnrollments.find((e) => !e.isRetake)?.className ?? "Turma A";

  // Descobre o curso e ano curricular a partir das inscrições do utilizador (ou fallback EI 1.º ano)
  let course = allCourses.find((item) => item.code === "EI") ?? allCourses[0];
  let curricularYear = 1;

  if (myEnrollments.length > 0) {
    const firstUnit = await c.courseUnits.findOne({ _id: myEnrollments[0]?.courseUnitId });
    if (firstUnit) {
      course = allCourses.find((item) => item._id.equals(firstUnit.courseId)) ?? course;
      curricularYear = firstUnit.curricularYear;
    }
  }

  const courseUnits = course
    ? await c.courseUnits
        .find({ courseId: course._id, curricularYear })
        .sort({ acronym: 1 })
        .toArray()
    : [];
  const unitIds = courseUnits.map((u) => u._id);

  // Carrega colegas inscritos nas UCs deste curso e ano no semestre ativo
  const [enrolledUserIds, unitAssessments] = await Promise.all([
    unitIds.length > 0
      ? c.enrollments.distinct("userId", {
          academicTermId: termId,
          courseUnitId: { $in: unitIds },
        })
      : Promise.resolve<string[]>([]),
    unitIds.length > 0
      ? c.assessments
          .find({
            academicTermId: termId,
            courseUnitId: { $in: unitIds },
            classScope: { $in: ["all", baseClass] },
          })
          .toArray()
      : Promise.resolve([]),
  ]);

  const uniqueMemberIds = Array.from(new Set([...enrolledUserIds, actor.id]));
  const objectIds = uniqueMemberIds
    .filter((id) => ObjectId.isValid(id))
    .map((id) => new ObjectId(id));

  const rawUsers = (await db
    .collection("user")
    .find(
      {
        $or: [
          { id: { $in: uniqueMemberIds } },
          ...(objectIds.length > 0 ? [{ _id: { $in: objectIds } }] : []),
        ],
      },
      { projection: { id: 1, name: 1, email: 1, role: 1 } }
    )
    .toArray()) as RawUserDoc[];

  const members: ClassMemberDto[] = rawUsers
    .map((u) => {
      const id = getUserId(u);
      return {
        id,
        name: u.name?.trim() || "Estudante",
        email: u.email ?? "",
        role: u.role ?? "student",
        isCurrentUser: id === actor.id,
      };
    })
    .filter((m) => m.id && m.role !== "teacher")
    .sort((a, b) => {
      if (a.role === "delegate" && b.role !== "delegate") return -1;
      if (b.role === "delegate" && a.role !== "delegate") return 1;
      return a.name.localeCompare(b.name, "pt");
    });

  const delegate = members.find((m) => m.role === "delegate") ?? null;

  const units: ClassUnitSummaryDto[] = courseUnits.map((unit) => {
    const forUnit = unitAssessments.filter((a) => a.courseUnitId.equals(unit._id));
    return {
      acronym: unit.acronym,
      name: unit.name,
      curricularYear: unit.curricularYear,
      assessmentsCount: forUnit.length,
      pendingCount: forUnit.filter((a) => a.status === "pending").length,
    };
  });

  const termLabel = term ? `${term.semester}.º semestre · ${term.academicYear}` : "1.º semestre";

  return {
    courseCode: course?.code ?? "EI",
    courseName: course?.name ?? "Engenharia Informática",
    curricularYear,
    baseClass,
    termLabel,
    delegate,
    membersCount: members.length,
    members,
    units,
  };
}
