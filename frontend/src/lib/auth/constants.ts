import type { SelectOption } from "$lib/components/ui/SelectInput.svelte";

export const INSTITUTIONAL_EMAIL_DOMAIN = "@ipvc.pt";
export const MIN_PASSWORD_LENGTH = 8;

export const COURSE_OPTIONS: SelectOption[] = [
  { value: "EI", label: "Engenharia Informática" },
  { value: "ERSC", label: "Engenharia de Redes e Sistemas de Computadores" },
  { value: "ECG", label: "Engenharia da Computação Gráfica e Multimédia" },
  { value: "EM", label: "Engenharia Mecânica" },
];

export const CURRICULAR_YEAR_OPTIONS: SelectOption[] = [
  { value: "1", label: "1.º ano" },
  { value: "2", label: "2.º ano" },
  { value: "3", label: "3.º ano" },
];

export type WeekLoadLevel = "low" | "medium" | "high";

export interface PreviewWeek {
  week: number;
  count: number;
  level: WeekLoadLevel;
}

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
