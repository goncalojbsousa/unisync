import { getSemesterWeek } from "@unisync/shared/semester";
import { ObjectId } from "mongodb";
import { toDateIso } from "../../lib/date";
import { findEnrolledUserIds } from "../../lib/enrollments";
import { getCollections } from "../collections";
import type { AssessmentDoc, CourseUnitDoc } from "../models";
import { SAMPLE_ASSESSMENTS, type SeedAssessmentFixture, TEST_ACCOUNTS } from "./fixtures.data";

const DAY_MS = 86_400_000;
// Uma avaliação de exemplo foi registada um mês antes da data (ou ontem, se ainda faltar mais)
const REGISTERED_DAYS_BEFORE = 30;

/** Docente de teste que leciona a UC. */
export function findSeedTeacherId(
  acronym: string,
  userIdByEmail: Map<string, string>
): string | undefined {
  const teacher = TEST_ACCOUNTS.find(
    (account) => account.role === "teacher" && account.units.includes(acronym)
  );
  return teacher && userIdByEmail.get(teacher.email);
}

/** Alunos gerados que estão inscritos na UC. As contas de teste ficam livres para experimentar. */
export async function findSeedStudentIds(
  unitId: ObjectId,
  classScope: string,
  userIdByEmail: Map<string, string>
): Promise<string[]> {
  const testAccountIds = new Set(userIdByEmail.values());
  const enrolledIds = await findEnrolledUserIds(unitId, classScope);
  return enrolledIds.filter((id) => !testAccountIds.has(id));
}

async function buildAssessment(
  item: SeedAssessmentFixture,
  unit: CourseUnitDoc,
  termId: ObjectId,
  userIdByEmail: Map<string, string>,
  now: Date
): Promise<AssessmentDoc> {
  const date = new Date(item.date);
  const createdAt = new Date(
    Math.min(now.getTime() - DAY_MS, date.getTime() - REGISTERED_DAYS_BEFORE * DAY_MS)
  );
  const studentIds = await findSeedStudentIds(unit._id, item.classScope, userIdByEmail);
  const teacherId = findSeedTeacherId(item.acronym, userIdByEmail);
  // no 1.º ano é a delegada que regista as datas, nos outros anos um aluno inscrito
  const delegateId = unit.curricularYear === 1 ? userIdByEmail.get("delegado@ipvc.pt") : undefined;
  const studentAuthorId = delegateId ?? studentIds[0];
  const authorId = item.source.type === "official_teacher" ? teacherId : studentAuthorId;
  const confirmerIds = studentIds.filter((id) => id !== authorId);

  return {
    _id: new ObjectId(),
    courseUnitId: unit._id,
    academicTermId: termId,
    classScope: item.classScope,
    type: item.type,
    title: item.title,
    date,
    hasTime: true,
    weekNumber: getSemesterWeek(toDateIso(date)),
    weight: item.weight,
    source: item.source,
    status: item.status,
    createdBy: authorId ?? "",
    ...(item.status === "official"
      ? { officialConfirmedBy: teacherId, officialConfirmedAt: createdAt }
      : {}),
    confirmations: confirmerIds
      .slice(0, item.confirmationsCount)
      .map((userId) => ({ userId, confirmedAt: createdAt })),
    reports: item.reportReason
      ? [
          {
            userId: confirmerIds[item.confirmationsCount] ?? "",
            reason: item.reportReason,
            createdAt: new Date(now.getTime() - 5 * 3_600_000),
          },
        ]
      : [],
    createdAt,
    updatedAt: createdAt,
  };
}

// Cria as avaliações de exemplo (se o semestre ainda não tiver nenhuma)
export async function seedAssessments(
  termId: ObjectId,
  unitByAcronym: Map<string, CourseUnitDoc>,
  userIdByEmail: Map<string, string>,
  now: Date
): Promise<void> {
  const c = getCollections();
  if ((await c.assessments.countDocuments({ academicTermId: termId })) > 0) return;

  const docs: AssessmentDoc[] = [];
  for (const item of SAMPLE_ASSESSMENTS) {
    const unit = unitByAcronym.get(item.acronym);
    if (unit) docs.push(await buildAssessment(item, unit, termId, userIdByEmail, now));
  }
  await c.assessments.insertMany(docs);
  console.log(`[seed] ${docs.length} avaliações de exemplo criadas.`);
}
