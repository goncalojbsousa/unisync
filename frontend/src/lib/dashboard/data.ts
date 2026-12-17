import {
  getSemesterWeek,
  HIGH_LOAD_COUNT,
  MEDIUM_LOAD_COUNT,
  SEMESTER_MAX_DATE,
  SEMESTER_MIN_DATE,
  SEMESTER_WEEKS,
} from "@unisync/shared/semester";
import type { PreviewWeek, WeekLoadLevel } from "$lib/dashboard/types";
import {
  MONTHS_SHORT_PT,
  parseDateIsoUtc,
  toLocalDateIso,
  WEEKDAYS_SUN_PT,
  WEEKDAYS_SUN_SHORT_PT,
} from "$lib/utils/dates";

export type AssessmentStatus = "confirmed" | "official" | "pending" | "contested";

export type AssessmentType =
  | "Teste escrito"
  | "Teste prático"
  | "Mini-teste"
  | "Entrega de projeto"
  | "Apresentação"
  | "Exame";

export type AssessmentSourceKind = "moodle" | "photo" | "class";

export const ASSESSMENT_TYPES: readonly AssessmentType[] = [
  "Entrega de projeto",
  "Teste escrito",
  "Teste prático",
  "Mini-teste",
  "Apresentação",
  "Exame",
];

/** Âmbitos possíveis de uma avaliação, com a etiqueta curta usada nos formulários. */
export const CLASS_SCOPE_CHOICES = [
  { value: "Todas as turmas", short: "Todas" },
  { value: "Turma A", short: "A" },
  { value: "Turma B", short: "B" },
  { value: "Turma C", short: "C" },
] as const;

export interface DashboardAssessment {
  id: string;
  date: string;
  time?: string;
  day: string;
  month: string;
  unitId: string;
  unitAcronym: string;
  unitName: string;
  title: string;
  type: AssessmentType;
  classScope: string;
  weight: number;
  sourceKind: AssessmentSourceKind;
  sourceValue: string;
  meta: string;
  week: number;
  status: AssessmentStatus;
  statusLabel: string;
}

/** Campos enviados à API para criar uma avaliação. */
export type NewAssessment = Pick<
  DashboardAssessment,
  | "unitId"
  | "type"
  | "title"
  | "classScope"
  | "date"
  | "time"
  | "weight"
  | "sourceKind"
  | "sourceValue"
>;

/** Campos que a administração pode alterar numa avaliação. */
export type AssessmentPatch = Pick<
  DashboardAssessment,
  "type" | "title" | "classScope" | "date" | "time" | "weight" | "status"
>;

export function sortByDate(assessments: DashboardAssessment[]): DashboardAssessment[] {
  return [...assessments].sort((a, b) => a.date.localeCompare(b.date));
}

export function getLoadLevel(count: number): WeekLoadLevel {
  if (count >= HIGH_LOAD_COUNT) return "high";
  if (count >= MEDIUM_LOAD_COUNT) return "medium";
  return "low";
}

export function getLoadLevelLabel(level: WeekLoadLevel): string {
  if (level === "high") return "Sobrecarregada";
  if (level === "medium") return "Moderada";
  return "Calma";
}

export function getLoadPillTone(level: WeekLoadLevel): "calm" | "mid" | "heavy" {
  if (level === "high") return "heavy";
  if (level === "medium") return "mid";
  return "calm";
}

export function formatAssessmentDateParts(dateIso: string): {
  day: string;
  month: string;
  weekday: string;
} {
  const dateObj = parseDateIsoUtc(dateIso);
  return {
    day: String(dateObj.getUTCDate()).padStart(2, "0"),
    month: MONTHS_SHORT_PT[dateObj.getUTCMonth()]?.toUpperCase() ?? "SET",
    weekday: WEEKDAYS_SUN_PT[dateObj.getUTCDay()] ?? "Segunda",
  };
}

export function buildSemesterWeeks(assessments: DashboardAssessment[]): PreviewWeek[] {
  const counts = new Map<number, number>();
  for (const item of assessments) {
    counts.set(item.week, (counts.get(item.week) ?? 0) + 1);
  }

  return Array.from({ length: SEMESTER_WEEKS }, (_, index) => {
    const week = index + 1;
    const count = counts.get(week) ?? 0;
    return {
      week,
      count,
      level: getLoadLevel(count),
    };
  });
}

export function pickInitialWeek(weeks: PreviewWeek[]): number {
  const firstCritical = weeks.find((item) => item.level === "high");
  if (firstCritical) return firstCritical.week;
  return weeks.find((item) => item.count > 0)?.week ?? 1;
}

/**
 * Semana "de hoje" no semestre (na pausa letiva é a seguinte). Fora do semestre
 * usa a semana antes da primeira semana crítica, para mostrar o que vem a seguir.
 */
export function getReferenceWeek(weeks: PreviewWeek[]): number {
  const today = toLocalDateIso(new Date());
  if (today >= SEMESTER_MIN_DATE && today <= SEMESTER_MAX_DATE) return getSemesterWeek(today);
  return Math.max(1, pickInitialWeek(weeks) - 1);
}

export function getWeekdayShort(dateIso: string): string {
  const dateObj = parseDateIsoUtc(dateIso);
  return WEEKDAYS_SUN_SHORT_PT[dateObj.getUTCDay()] ?? "SEG";
}

export function getAssessmentSourceLabel(assessment: DashboardAssessment): string {
  if (assessment.sourceKind === "moodle") return "Moodle";
  if (assessment.sourceKind === "photo") return "Foto do slide";
  return "Dito na aula";
}
