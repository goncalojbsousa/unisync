import { COURSE_CATALOG, DEFAULT_CLASSES } from "@unisync/shared/catalog";
import { COURSE_OPTIONS } from "$lib/auth/constants";

export interface CourseUnitOption {
  /** "<curso>-<sigla>", por exemplo "ei-aed" */
  id: string;
  courseId: string;
  acronym: string;
  name: string;
  curricularYear: 1 | 2 | 3;
  semester: 1 | 2;
  ects: number;
  classes: string[];
}

/** Todas as UCs do catálogo oficial, no formato usado pelos formulários. */
export const COURSE_UNITS_CATALOG: CourseUnitOption[] = COURSE_CATALOG.flatMap((course) =>
  course.units.map(([acronym, name, curricularYear, semester, ects]) => ({
    id: `${course.code}-${acronym}`.toLowerCase(),
    courseId: course.code,
    acronym,
    name,
    curricularYear,
    semester,
    ects,
    classes: [...DEFAULT_CLASSES],
  }))
);

export interface SelectedUnit {
  unitId: string;
  acronym: string;
  name: string;
  curricularYear: number;
  className: string;
  isRetake: boolean;
}

export function getUnitsByCourse(courseId: string): CourseUnitOption[] {
  return COURSE_UNITS_CATALOG.filter((unit) => unit.courseId === courseId);
}

export function getClassesForUnit(unitId: string): string[] {
  const found = COURSE_UNITS_CATALOG.find((item) => item.id === unitId);
  return found ? found.classes : [...DEFAULT_CLASSES];
}

export function toSelectedUnit(
  unit: CourseUnitOption,
  studentYear: number,
  className = unit.classes[0] ?? "Turma A"
): SelectedUnit {
  return {
    unitId: unit.id,
    acronym: unit.acronym,
    name: unit.name,
    curricularYear: unit.curricularYear,
    className,
    isRetake: unit.curricularYear < studentYear,
  };
}

export function getCourseLabel(courseId: string): string {
  return COURSE_OPTIONS.find((item) => item.value === courseId)?.label ?? "Engenharia Informática";
}

export function formatCourseHeader(courseId: string, curricularYear: number): string {
  return `${getCourseLabel(courseId)} · ${curricularYear}.º ano`;
}
