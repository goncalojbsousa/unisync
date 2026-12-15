import { HIGH_LOAD_COUNT, MEDIUM_LOAD_COUNT, SEMESTER_WEEKS } from "@unisync/shared/semester";
import { getCollections } from "../../db/collections";
import type { AssessmentDoc, EnrollmentDoc } from "../../db/models";
import { findEnrolledUserIds } from "../../lib/enrollments";
import { requireAssessment } from "./assessments.service";

// carga da turma numa semana, sem contar a avaliação escolhida
export interface WeekLoadDto {
  week: number;
  totalStudents: number;
  calmCount: number;
  moderateCount: number;
  overloadedCount: number;
  /** alunos que ficariam sobrecarregados se a avaliação passasse para esta semana */
  afterOverloadedCount: number;
}

type LoadEnrollment = Pick<EnrollmentDoc, "userId" | "courseUnitId" | "className">;
type LoadAssessment = Pick<AssessmentDoc, "courseUnitId" | "classScope" | "weekNumber">;

// Conta as avaliações de cada aluno em cada semana e agrupa os alunos por nível de carga
export function buildWeekLoads(
  userIds: string[],
  enrollments: LoadEnrollment[],
  assessments: LoadAssessment[]
): WeekLoadDto[] {
  const assessmentsByUnit = Map.groupBy(assessments, (item) => item.courseUnitId.toHexString());
  const weeksByUser = new Map(userIds.map((id) => [id, new Array<number>(SEMESTER_WEEKS).fill(0)]));

  for (const { userId, courseUnitId, className } of enrollments) {
    const weeks = weeksByUser.get(userId);
    if (!weeks) continue;
    for (const item of assessmentsByUnit.get(courseUnitId.toHexString()) ?? []) {
      if (item.classScope === "all" || item.classScope === className) weeks[item.weekNumber - 1]++;
    }
  }

  return Array.from({ length: SEMESTER_WEEKS }, (_, index) => {
    const counts = [...weeksByUser.values()].map((weeks) => weeks[index] ?? 0);
    const atLeast = (minimum: number) => counts.filter((count) => count >= minimum).length;
    const overloadedCount = atLeast(HIGH_LOAD_COUNT);
    const moderateCount = atLeast(MEDIUM_LOAD_COUNT) - overloadedCount;
    return {
      week: index + 1,
      totalStudents: counts.length,
      calmCount: counts.length - moderateCount - overloadedCount,
      moderateCount,
      overloadedCount,
      afterOverloadedCount: atLeast(HIGH_LOAD_COUNT - 1),
    };
  });
}

// Carga semanal dos alunos abrangidos por uma avaliação (só totais, sem identificar ninguém)
export async function getClassLoad(assessmentId: string): Promise<WeekLoadDto[]> {
  const assessment = await requireAssessment(assessmentId);
  const { academicTermId } = assessment;
  const c = getCollections();
  const userIds = await findEnrolledUserIds(assessment.courseUnitId, assessment.classScope);
  const [enrollments, assessments] = await Promise.all([
    c.enrollments.find({ userId: { $in: userIds }, academicTermId }).toArray(),
    c.assessments.find({ academicTermId, _id: { $ne: assessment._id } }).toArray(),
  ]);
  return buildWeekLoads(userIds, enrollments, assessments);
}
