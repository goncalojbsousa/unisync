import { ObjectId } from "mongodb";
import { getCollections } from "../db/collections";
import type { CourseUnitDoc } from "../db/models";
import { SEMESTER_END_UTC, SEMESTER_START_UTC } from "./date";

export const DEFAULT_CLASSES = ["Turma A", "Turma B", "Turma C"] as const;
export const ALL_CLASSES_LABEL = "Todas as turmas";

export function normalizeClassScope(classScope: string): string {
  const trimmed = classScope.trim();
  if (!trimmed || trimmed === ALL_CLASSES_LABEL) return "all";
  return trimmed;
}

export function formatClassScope(classScope: string): string {
  return classScope === "all" ? ALL_CLASSES_LABEL : classScope;
}

export async function getActiveTermId(): Promise<ObjectId> {
  const c = getCollections();
  const activeTerm = await c.academicTerms.findOne({ isActive: true });
  if (activeTerm) return activeTerm._id;

  const fallback = await c.academicTerms.findOne({});
  if (fallback) return fallback._id;

  const now = new Date();
  const createdId = new ObjectId();
  await c.academicTerms.insertOne({
    _id: createdId,
    academicYear: "2025/26",
    semester: 1,
    startDate: new Date(SEMESTER_START_UTC),
    endDate: new Date(SEMESTER_END_UTC),
    totalWeeks: 15,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });
  return createdId;
}

export async function getCourseUnitMap(unitIds: ObjectId[]): Promise<Map<string, CourseUnitDoc>> {
  const uniqueIds = Array.from(new Set(unitIds.map((id) => id.toHexString()))).map(
    (id) => new ObjectId(id)
  );
  if (uniqueIds.length === 0) return new Map();

  const c = getCollections();
  const units = await c.courseUnits.find({ _id: { $in: uniqueIds } }).toArray();
  return new Map(units.map((u) => [u._id.toHexString(), u]));
}

export async function resolveCourseUnit(input: {
  unitId?: string;
  unitAcronym?: string;
  unitName?: string;
}): Promise<CourseUnitDoc> {
  const c = getCollections();

  if (input.unitId && ObjectId.isValid(input.unitId)) {
    const byId = await c.courseUnits.findOne({ _id: new ObjectId(input.unitId) });
    if (byId) return byId;
  }

  const acronym = input.unitAcronym?.trim().toUpperCase();
  if (acronym) {
    const byAcronym = await c.courseUnits.findOne({ acronym });
    if (byAcronym) return byAcronym;
  }

  if (input.unitName?.trim()) {
    const byName = await c.courseUnits.findOne({ name: input.unitName.trim() });
    if (byName) return byName;
  }

  const firstCourse = await c.courses.findOne({});
  const courseId = firstCourse?._id ?? new ObjectId();
  const now = new Date();
  const created: CourseUnitDoc = {
    _id: new ObjectId(),
    courseId,
    acronym: acronym || "UC",
    name: input.unitName?.trim() || acronym || "Unidade Curricular",
    curricularYear: 1,
    semester: 1,
    classes: [...DEFAULT_CLASSES],
    teacherIds: [],
    createdAt: now,
    updatedAt: now,
  };
  await c.courseUnits.insertOne(created);
  return created;
}
