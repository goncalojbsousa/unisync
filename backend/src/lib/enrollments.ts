import type { ObjectId } from "mongodb";
import { getCollections } from "../db/collections";
import type { EnrollmentDoc } from "../db/models";
import { hasRole, type RequestActor } from "../plugins/auth.plugin";
import { getActiveTermId, getCourseUnitMap } from "./academic";

// funcoes partilhadas sobre inscricoes, usadas nas avaliacoes e nas propostas

// docentes e admin veem todas as ucs, os alunos so as ucs onde estao inscritos
export function seesAllUnits(actor: RequestActor): boolean {
  return hasRole(actor, "teacher", "admin");
}

// inscricoes do utilizador no semestre ativo
export async function getUserEnrollments(userId: string): Promise<EnrollmentDoc[]> {
  const termId = await getActiveTermId();
  return getCollections().enrollments.find({ userId, academicTermId: termId }).toArray();
}

// cria o filtro do mongo para avaliacoes ou propostas das ucs e turmas do aluno
// para cada inscricao aceita a turma do aluno ou all (que vale para todas as turmas)
// Sem inscrições devolve null (não há nada para mostrar)
export function enrolledScopeFilter(enrollments: EnrollmentDoc[]) {
  if (enrollments.length === 0) return null;
  return {
    $or: enrollments.map((item) => ({
      courseUnitId: item.courseUnitId,
      classScope: { $in: ["all", item.className] },
    })),
  };
}

// Devolve o filtro de âmbito para o ator atual:
// - {} para docentes e admin (veem tudo)
// - filtro $or para alunos inscritos
// - null para alunos sem inscrições (caller devolve [])
export async function getActorScopeFilter(
  actor: RequestActor
): Promise<Record<string, unknown> | null> {
  if (seesAllUnits(actor)) return {};
  return enrolledScopeFilter(await getUserEnrollments(actor.id));
}

// filtro das inscricoes de uma uc no semestre ativo
// com all conta todas as turmas, senao so a turma indicada
async function scopeQuery(courseUnitId: ObjectId, classScope: string) {
  const termId = await getActiveTermId();
  return classScope === "all"
    ? { courseUnitId, academicTermId: termId }
    : { courseUnitId, academicTermId: termId, className: classScope };
}

// verifica se o utilizador esta inscrito na uc e turma (usado para saber se pode votar)
export async function isEnrolledIn(
  userId: string,
  courseUnitId: ObjectId,
  classScope: string
): Promise<boolean> {
  const query = await scopeQuery(courseUnitId, classScope);
  return (await getCollections().enrollments.countDocuments({ ...query, userId })) > 0;
}

// ids dos alunos inscritos na uc e turma, sem repetidos
export async function findEnrolledUserIds(
  courseUnitId: ObjectId,
  classScope: string
): Promise<string[]> {
  const query = await scopeQuery(courseUnitId, classScope);
  return getCollections().enrollments.distinct("userId", query);
}

// alunos inscritos em pelo menos uma uc do curso e ano, no semestre ativo
// sao eles que podem votar e candidatar-se na eleicao do delegado
export async function findCourseYearUserIds(
  courseId: ObjectId,
  curricularYear: number
): Promise<string[]> {
  const c = getCollections();
  const termId = await getActiveTermId();
  const unitIds = await c.courseUnits.distinct("_id", { courseId, curricularYear });
  return c.enrollments.distinct("userId", {
    academicTermId: termId,
    courseUnitId: { $in: unitIds },
  });
}

// cursos e anos em que o utilizador tem ucs, no formato de courseYearKey
export async function getUserCourseYears(userId: string): Promise<Set<string>> {
  const enrollments = await getUserEnrollments(userId);
  const units = await getCourseUnitMap(enrollments.map((item) => item.courseUnitId));
  return new Set(
    [...units.values()].map((unit) => courseYearKey(unit.courseId, unit.curricularYear))
  );
}

export function courseYearKey(courseId: ObjectId, curricularYear: number): string {
  return `${courseId.toHexString()}:${curricularYear}`;
}

// conta os alunos inscritos na uc e turma (base do quorum das propostas)
export async function countEnrolled(courseUnitId: ObjectId, classScope: string): Promise<number> {
  const query = await scopeQuery(courseUnitId, classScope);
  return getCollections().enrollments.countDocuments(query);
}
