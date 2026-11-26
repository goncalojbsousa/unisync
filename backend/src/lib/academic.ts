import { ObjectId } from "mongodb";
import { getCollections } from "../db/collections";
import type { CourseUnitDoc } from "../db/models";

// turmas que cada uc tem por defeito
export const DEFAULT_CLASSES = ["Turma A", "Turma B", "Turma C"] as const;
export const ALL_CLASSES_LABEL = "Todas as turmas";

// na base de dados todas as turmas guardam-se como all
// converte o texto do frontend (todas as turmas) para all
export function normalizeClassScope(classScope: string): string {
  const trimmed = classScope.trim();
  if (!trimmed || trimmed === ALL_CLASSES_LABEL) return "all";
  return trimmed;
}

// faz o contrario: converte all para o texto que o frontend mostra
export function formatClassScope(classScope: string): string {
  return classScope === "all" ? ALL_CLASSES_LABEL : classScope;
}

// devolve o id do semestre ativo
// sem semestre ativo a base de dados nao foi preparada, por isso da erro
export async function getActiveTermId(): Promise<ObjectId> {
  const activeTerm = await getCollections().academicTerms.findOne({ isActive: true });
  if (!activeTerm) {
    throw new Error("Nenhum semestre ativo. Corre bun run db:seed.");
  }
  return activeTerm._id;
}

// carrega varias ucs de uma vez e devolve um mapa id -> uc
// evita fazer uma consulta por cada avaliacao ou proposta
export async function getCourseUnitMap(unitIds: ObjectId[]): Promise<Map<string, CourseUnitDoc>> {
  const uniqueIds = Array.from(new Set(unitIds.map((id) => id.toHexString()))).map(
    (id) => new ObjectId(id)
  );
  if (uniqueIds.length === 0) return new Map();

  const c = getCollections();
  const units = await c.courseUnits.find({ _id: { $in: uniqueIds } }).toArray();
  return new Map(units.map((u) => [u._id.toHexString(), u]));
}

// procura a uc pela sigla do curso e pela sigla da uc (por exemplo ei + sir)
// a mesma sigla pode existir em varios cursos, por isso o curso e obrigatorio
// devolve null se o curso ou a uc nao existirem
export async function findCourseUnit(
  courseCode: string,
  acronym: string
): Promise<CourseUnitDoc | null> {
  const c = getCollections();
  const course = await c.courses.findOne({ code: courseCode.trim().toUpperCase() });
  if (!course) return null;
  return c.courseUnits.findOne({ courseId: course._id, acronym: acronym.trim().toUpperCase() });
}

// verifica se a turma existe na uc (all quer dizer todas as turmas)
export function isValidClassScope(unit: CourseUnitDoc, classScope: string): boolean {
  return classScope === "all" || unit.classes.includes(classScope);
}
