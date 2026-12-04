import { SEMESTER_START_UTC } from "$lib/dashboard/timeline";
import type { PreviewWeek, WeekLoadLevel } from "$lib/dashboard/types";
import {
  MONTHS_SHORT_PT,
  parseDateIsoUtc,
  WEEKDAYS_SUN_PT,
  WEEKDAYS_SUN_SHORT_PT,
} from "$lib/utils/dates";

export type { PreviewWeek, WeekLoadLevel };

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

export function getLoadLevel(count: number): WeekLoadLevel {
  if (count >= 4) return "high";
  if (count >= 2) return "medium";
  return "low";
}

export function getLoadLevelLabel(level: WeekLoadLevel): string {
  if (level === "high") return "Sobrecarregada";
  if (level === "medium") return "Moderada";
  return "Calma";
}

export function getSemesterWeekFromDate(dateIso: string): number {
  const parts = dateIso.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return 1;
  const targetUtc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  const diffDays = Math.floor((targetUtc - SEMESTER_START_UTC) / 86_400_000);
  const week = Math.floor(diffDays / 7) + 1;
  return Math.min(15, Math.max(1, week));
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

export function buildSemesterWeeks(
  assessments: DashboardAssessment[],
  totalWeeks = 15
): PreviewWeek[] {
  const counts = new Map<number, number>();
  for (const item of assessments) {
    counts.set(item.week, (counts.get(item.week) ?? 0) + 1);
  }

  return Array.from({ length: totalWeeks }, (_, index) => {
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
  const firstNonEmpty = weeks.find((item) => item.count > 0);
  return firstNonEmpty ? firstNonEmpty.week : 1;
}

/**
 * Semana "de hoje" no semestre. Fora do semestre (o protótipo usa o calendário 2025/26),
 * usa a semana antes da primeira semana crítica, para mostrar o que vem a seguir.
 */
export function getReferenceWeek(weeks: PreviewWeek[], today: Date = new Date()): number {
  const iso = today.toISOString().slice(0, 10);
  const dayDiff = Math.floor((Date.parse(iso) - SEMESTER_START_UTC) / 86_400_000);
  if (dayDiff >= 0 && dayDiff < weeks.length * 7) return Math.floor(dayDiff / 7) + 1;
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
