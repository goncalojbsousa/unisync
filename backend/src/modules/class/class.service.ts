import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { CourseDoc, CourseUnitDoc, EnrollmentDoc } from "../../db/models";
import { getDb } from "../../db/mongo";
import { getActiveTermId } from "../../lib/academic";
import type { RequestActor } from "../../plugins/auth.plugin";

export interface ClassMemberDto {
  id: string;
  name: string;
  email: string;
  role: string;
  isCurrentUser: boolean;
  studentNumber: string | null;
  courseId: string | null;
  curricularYear: number | null;
  isWorkingStudent: boolean;
  className: string | null;
  enrolledUnits: string[];
}

export interface ClassUnitSummaryDto {
  acronym: string;
  name: string;
  curricularYear: number;
  assessmentsCount: number;
  pendingCount: number;
}

export interface ClassCourseOptionDto {
  code: string;
  name: string;
  years: number[];
  classes: string[];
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
  availableCourses?: ClassCourseOptionDto[];
}

export interface ClassOverviewFilter {
  courseCode?: string;
  curricularYear?: number;
  className?: string;
}

interface RawUserDoc {
  _id?: ObjectId | string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  studentNumber?: string;
  courseId?: string;
  curricularYear?: number;
  isWorkingStudent?: boolean;
}

function getUserId(doc: RawUserDoc): string {
  if (typeof doc.id === "string" && doc.id) return doc.id;
  if (doc._id instanceof ObjectId) return doc._id.toHexString();
  if (typeof doc._id === "string") return doc._id;
  return "";
}

/** Determina curso, ano curricular e turma alvo (respeitando filtros explícitos de admin). */
async function resolveTargetClassScope(
  allCourses: CourseDoc[],
  myEnrollments: EnrollmentDoc[],
  isAdmin: boolean,
  filter?: ClassOverviewFilter
): Promise<{
  course: CourseDoc | undefined;
  curricularYear: number;
  baseClass: string;
  hasExplicitFilter: boolean;
}> {
  let baseClass = myEnrollments.find((e) => !e.isRetake)?.className ?? "Turma A";
  let course = allCourses.find((item) => item.code === "EI") ?? allCourses[0];
  let curricularYear = 1;

  if (myEnrollments.length > 0) {
    const firstUnit = await getCollections().courseUnits.findOne({
      _id: myEnrollments[0]?.courseUnitId,
    });
    if (firstUnit) {
      course = allCourses.find((item) => item._id.equals(firstUnit.courseId)) ?? course;
      curricularYear = firstUnit.curricularYear;
    }
  }

  const hasExplicitFilter =
    isAdmin &&
    Boolean(filter?.courseCode?.trim() || filter?.curricularYear || filter?.className?.trim());

  if (isAdmin) {
    if (filter?.courseCode?.trim()) {
      const requestedCode = filter.courseCode.trim().toUpperCase();
      const requested = allCourses.find((item) => item.code.toUpperCase() === requestedCode);
      if (requested) course = requested;
    }
    if (filter?.curricularYear && filter.curricularYear >= 1 && filter.curricularYear <= 5) {
      curricularYear = Math.round(filter.curricularYear);
    }
    if (filter?.className?.trim()) {
      baseClass = filter.className.trim();
    }
  }

  return { course, curricularYear, baseClass, hasExplicitFilter };
}

/** Carrega os utilizadores da turma juntamente com as respetivas inscrições no semestre ativo. */
async function loadClassMembers(
  memberIds: string[],
  actorId: string,
  termId: ObjectId
): Promise<ClassMemberDto[]> {
  if (memberIds.length === 0) return [];

  const c = getCollections();
  const db = getDb();
  const objectIds = memberIds.filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));

  const [rawUsers, memberEnrollments] = await Promise.all([
    db
      .collection("user")
      .find(
        {
          $or: [
            { id: { $in: memberIds } },
            ...(objectIds.length > 0 ? [{ _id: { $in: objectIds } }] : []),
          ],
        },
        {
          projection: {
            id: 1,
            name: 1,
            email: 1,
            role: 1,
            studentNumber: 1,
            courseId: 1,
            curricularYear: 1,
            isWorkingStudent: 1,
          },
        }
      )
      .toArray() as Promise<RawUserDoc[]>,
    c.enrollments.find({ userId: { $in: memberIds }, academicTermId: termId }).toArray(),
  ]);

  const enrolledUnitIds = Array.from(
    new Set(memberEnrollments.map((item) => item.courseUnitId.toHexString()))
  ).map((id) => new ObjectId(id));
  const enrolledUnitDocs =
    enrolledUnitIds.length > 0
      ? await c.courseUnits
          .find({ _id: { $in: enrolledUnitIds } }, { projection: { acronym: 1 } })
          .toArray()
      : [];
  const unitAcronymById = new Map(
    enrolledUnitDocs.map((unit) => [unit._id.toHexString(), unit.acronym])
  );

  const enrollmentsByUser = new Map<string, EnrollmentDoc[]>();
  for (const enrollment of memberEnrollments) {
    const list = enrollmentsByUser.get(enrollment.userId) ?? [];
    list.push(enrollment);
    enrollmentsByUser.set(enrollment.userId, list);
  }

  return rawUsers
    .map((user) => {
      const id = getUserId(user);
      const userEnrollments = enrollmentsByUser.get(id) ?? [];
      const memberClass =
        userEnrollments.find((e) => !e.isRetake)?.className ??
        userEnrollments[0]?.className ??
        null;
      const enrolledUnits = Array.from(
        new Set(
          userEnrollments
            .map((e) => unitAcronymById.get(e.courseUnitId.toHexString()))
            .filter((acronym): acronym is string => Boolean(acronym))
        )
      ).sort((a, b) => a.localeCompare(b, "pt"));

      return {
        id,
        name: user.name?.trim() || "Estudante",
        email: user.email ?? "",
        role: user.role ?? "student",
        isCurrentUser: id === actorId,
        studentNumber:
          typeof user.studentNumber === "string" && user.studentNumber.trim()
            ? user.studentNumber.trim()
            : null,
        courseId:
          typeof user.courseId === "string" && user.courseId.trim() ? user.courseId.trim() : null,
        curricularYear: typeof user.curricularYear === "number" ? user.curricularYear : null,
        isWorkingStudent: Boolean(user.isWorkingStudent),
        className: memberClass,
        enrolledUnits,
      };
    })
    .filter((member) => member.id && member.role !== "teacher")
    .sort((a, b) => {
      if (a.role === "delegate" && b.role !== "delegate") return -1;
      if (b.role === "delegate" && a.role !== "delegate") return 1;
      return a.name.localeCompare(b.name, "pt");
    });
}

/** Agrupa cursos, anos curriculares e turmas disponíveis para o seletor de administrador. */
function buildAvailableCourseOptions(
  allCourses: CourseDoc[],
  allUnits: Pick<CourseUnitDoc, "courseId" | "curricularYear" | "classes">[]
): ClassCourseOptionDto[] {
  return allCourses.map((course) => {
    const unitsForCourse = allUnits.filter((unit) => unit.courseId.equals(course._id));
    const years = Array.from(new Set(unitsForCourse.map((unit) => unit.curricularYear))).sort(
      (a, b) => a - b
    );
    const classes = Array.from(new Set(unitsForCourse.flatMap((unit) => unit.classes))).sort(
      (a, b) => a.localeCompare(b, "pt")
    );
    return {
      code: course.code,
      name: course.name,
      years: years.length > 0 ? years : [1, 2, 3],
      classes: classes.length > 0 ? classes : ["Turma A", "Turma B", "Turma C"],
    };
  });
}

export async function getClassOverview(
  actor: RequestActor,
  filter?: ClassOverviewFilter
): Promise<ClassOverviewDto> {
  const c = getCollections();
  const termId = await getActiveTermId();
  const isAdmin = actor.role === "admin";

  const [term, myEnrollments, allCourses] = await Promise.all([
    c.academicTerms.findOne({ _id: termId }),
    c.enrollments.find({ userId: actor.id, academicTermId: termId }).toArray(),
    c.courses.find({}).sort({ code: 1 }).toArray(),
  ]);

  const { course, curricularYear, baseClass, hasExplicitFilter } = await resolveTargetClassScope(
    allCourses,
    myEnrollments,
    isAdmin,
    filter
  );

  const courseUnits = course
    ? await c.courseUnits
        .find({ courseId: course._id, curricularYear })
        .sort({ acronym: 1 })
        .toArray()
    : [];
  const unitIds = courseUnits.map((unit) => unit._id);

  const enrollmentScope = {
    academicTermId: termId,
    courseUnitId: { $in: unitIds },
    ...(hasExplicitFilter ? { className: baseClass } : {}),
  };

  const [enrolledUserIds, unitAssessments, allUnitsForOptions] = await Promise.all([
    unitIds.length > 0
      ? c.enrollments.distinct("userId", enrollmentScope)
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
    isAdmin
      ? c.courseUnits
          .find({}, { projection: { courseId: 1, curricularYear: 1, classes: 1 } })
          .toArray()
      : Promise.resolve([]),
  ]);

  const uniqueMemberIds = Array.from(
    new Set(hasExplicitFilter ? enrolledUserIds : [...enrolledUserIds, actor.id])
  );
  const members = await loadClassMembers(uniqueMemberIds, actor.id, termId);
  const delegate = members.find((member) => member.role === "delegate") ?? null;

  const units: ClassUnitSummaryDto[] = courseUnits.map((unit) => {
    const forUnit = unitAssessments.filter((assessment) =>
      assessment.courseUnitId.equals(unit._id)
    );
    return {
      acronym: unit.acronym,
      name: unit.name,
      curricularYear: unit.curricularYear,
      assessmentsCount: forUnit.length,
      pendingCount: forUnit.filter((assessment) => assessment.status === "pending").length,
    };
  });

  const termLabel = term ? `${term.semester}.º semestre · ${term.academicYear}` : "1.º semestre";
  const availableCourses = isAdmin
    ? buildAvailableCourseOptions(allCourses, allUnitsForOptions)
    : undefined;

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
    ...(availableCourses ? { availableCourses } : {}),
  };
}
