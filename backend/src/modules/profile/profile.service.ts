import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { EnrollmentDoc } from "../../db/models";
import { findCourseUnit, getActiveTermId, getCourseUnitMap } from "../../lib/academic";
import { getUserEnrollments } from "../../lib/enrollments";

// uma uc do perfil, identificada pela sigla do curso e da uc (por exemplo ei + sir)
// o frontend nao conhece os ids do mongo, por isso usa estas siglas
export interface EnrollmentInput {
  courseCode: string;
  acronym: string;
  className: string;
  isRetake: boolean;
}

// inscricao devolvida ao frontend, com o nome e o ano da uc
export interface EnrollmentDto extends EnrollmentInput {
  name: string;
  curricularYear: number;
}

// lista as ucs e turmas do utilizador no semestre ativo
export async function listMyEnrollments(userId: string): Promise<EnrollmentDto[]> {
  const enrollments = await getUserEnrollments(userId);
  if (enrollments.length === 0) return [];
  const unitMap = await getCourseUnitMap(enrollments.map((item) => item.courseUnitId));
  // carrega os cursos para saber a sigla do curso de cada uc
  const courseIds = [...unitMap.values()].map((unit) => unit.courseId);
  const courses = await getCollections()
    .courses.find({ _id: { $in: courseIds } })
    .toArray();
  const courseCodeById = new Map(courses.map((course) => [course._id.toHexString(), course.code]));

  // inscricoes de ucs que ja nao existem sao ignoradas
  return enrollments.flatMap((item) => {
    const unit = unitMap.get(item.courseUnitId.toHexString());
    if (!unit) return [];
    return [
      {
        courseCode: courseCodeById.get(unit.courseId.toHexString()) ?? "",
        acronym: unit.acronym,
        name: unit.name,
        curricularYear: unit.curricularYear,
        className: item.className,
        isRetake: item.isRetake,
      },
    ];
  });
}

// substitui todas as inscricoes do utilizador no semestre ativo pela lista nova
// primeiro valida tudo, assim uma uc invalida nao altera nada
// devolve null se alguma uc ou turma nao existir
export async function replaceMyEnrollments(
  userId: string,
  inputs: EnrollmentInput[]
): Promise<EnrollmentDto[] | null> {
  const termId = await getActiveTermId();
  const now = new Date();
  const docs: EnrollmentDoc[] = [];

  for (const input of inputs) {
    const unit = await findCourseUnit(input.courseCode, input.acronym);
    // a uc tem de existir e a turma tem de ser uma das turmas da uc
    if (!unit?.classes.includes(input.className)) return null;
    // ignora ucs repetidas na mesma lista
    if (docs.some((doc) => doc.courseUnitId.equals(unit._id))) continue;

    docs.push({
      _id: new ObjectId(),
      userId,
      courseUnitId: unit._id,
      academicTermId: termId,
      className: input.className,
      isRetake: input.isRetake,
      createdAt: now,
      updatedAt: now,
    });
  }

  // grava primeiro as novas e so no fim remove as que sairam da lista
  // se algo falhar a meio, o aluno nunca fica sem as inscricoes que ja tinha
  const { enrollments } = getCollections();
  if (docs.length > 0) {
    await enrollments.bulkWrite(
      docs.map(({ className, isRetake, updatedAt, ...identity }) => ({
        updateOne: {
          filter: { userId, courseUnitId: identity.courseUnitId, academicTermId: termId },
          update: { $set: { className, isRetake, updatedAt }, $setOnInsert: identity },
          upsert: true,
        },
      }))
    );
  }
  await enrollments.deleteMany({
    userId,
    academicTermId: termId,
    courseUnitId: { $nin: docs.map((doc) => doc.courseUnitId) },
  });

  return listMyEnrollments(userId);
}
