import type { PreviewWeek, WeekLoadLevel } from "$lib/auth/constants";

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

const SEMESTER_START_UTC = Date.UTC(2025, 8, 15); // 15 set. 2025
const STORAGE_KEY = "unisync.assessments.v1";

const MONTHS_PT = [
  "JAN",
  "FEV",
  "MAR",
  "ABR",
  "MAI",
  "JUN",
  "JUL",
  "AGO",
  "SET",
  "OUT",
  "NOV",
  "DEZ",
];

const WEEKDAYS_PT = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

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
  const [year, month, day] = dateIso.split("-").map(Number);
  const dateObj = new Date(Date.UTC(year, (month || 1) - 1, day || 1));
  return {
    day: String(day || 1).padStart(2, "0"),
    month: MONTHS_PT[dateObj.getUTCMonth()] ?? "SET",
    weekday: WEEKDAYS_PT[dateObj.getUTCDay()] ?? "Segunda",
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

export function loadDashboardAssessments(): DashboardAssessment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DashboardAssessment[]) : [];
  } catch {
    return [];
  }
}

export function saveDashboardAssessments(items: DashboardAssessment[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function appendDashboardAssessment(
  current: DashboardAssessment[],
  assessment: DashboardAssessment
): DashboardAssessment[] {
  const next = [...current, assessment].sort((a, b) => a.date.localeCompare(b.date));
  saveDashboardAssessments(next);
  return next;
}

export function updateDashboardAssessmentStatus(
  current: DashboardAssessment[],
  assessmentId: string,
  status: AssessmentStatus
): DashboardAssessment[] {
  const next = current.map((item) => {
    if (item.id !== assessmentId) return item;
    if (status === "confirmed") {
      const match = item.statusLabel.match(/(\d+)/);
      const count = (match ? Number(match[1]) : 0) + 1;
      return {
        ...item,
        status: "confirmed" as const,
        statusLabel: `Confirmada · ${count} ${count === 1 ? "colega" : "colegas"}`,
      };
    }
    if (status === "contested") {
      return {
        ...item,
        status: "contested" as const,
        statusLabel: "Contestada",
      };
    }
    return { ...item, status };
  });
  saveDashboardAssessments(next);
  return next;
}
