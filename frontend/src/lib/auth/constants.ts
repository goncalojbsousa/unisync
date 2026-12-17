import { COURSE_CATALOG } from "@unisync/shared/catalog";
import type { SelectOption } from "$lib/components/ui/SelectInput.svelte";
import type { PreviewWeek } from "$lib/dashboard/types";

export const INSTITUTIONAL_EMAIL_DOMAIN = "@ipvc.pt";
export const MIN_PASSWORD_LENGTH = 8;

export const COURSE_OPTIONS: SelectOption[] = COURSE_CATALOG.map((course) => ({
  value: course.code,
  label: course.name,
}));

export const CURRICULAR_YEAR_OPTIONS: SelectOption[] = [
  { value: "1", label: "1.º ano" },
  { value: "2", label: "2.º ano" },
  { value: "3", label: "3.º ano" },
];

/** Dados ilustrativos das 15 semanas do semestre (alinhados com os mockups). */
export const SEMESTER_PREVIEW_WEEKS: PreviewWeek[] = [
  { week: 1, count: 0, level: "low" },
  { week: 2, count: 1, level: "low" },
  { week: 3, count: 0, level: "low" },
  { week: 4, count: 1, level: "low" },
  { week: 5, count: 2, level: "medium" },
  { week: 6, count: 1, level: "low" },
  { week: 7, count: 2, level: "medium" },
  { week: 8, count: 1, level: "low" },
  { week: 9, count: 4, level: "high" },
  { week: 10, count: 1, level: "low" },
  { week: 11, count: 0, level: "low" },
  { week: 12, count: 2, level: "medium" },
  { week: 13, count: 1, level: "low" },
  { week: 14, count: 2, level: "medium" },
  { week: 15, count: 1, level: "low" },
];
