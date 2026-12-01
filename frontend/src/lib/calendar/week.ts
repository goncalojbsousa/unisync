import type { WeekLoadLevel } from "$lib/auth/constants";
import type { AssessmentType, DashboardAssessment } from "$lib/dashboard/data";
import { getSemesterWeekStartDate } from "$lib/dashboard/timeline";

/** Primeira e última hora visíveis na grelha semanal. */
export const DAY_START_HOUR = 8;
export const DAY_END_HOUR = 19;
/** Altura (px) de uma hora na grelha. */
export const HOUR_HEIGHT = 60;

export const WEEKDAY_LABELS = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
] as const;
export const WEEKDAY_SHORT = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"] as const;

const MONTHS_LONG = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];
const MONTHS_SHORT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

/** Duração estimada (minutos) de cada tipo de avaliação com hora marcada. */
const TYPE_DURATION: Record<AssessmentType, number> = {
  "Teste escrito": 120,
  "Teste prático": 120,
  "Mini-teste": 60,
  "Entrega de projeto": 60,
  Apresentação: 60,
  Exame: 180,
};

export interface WeekDay {
  index: number;
  iso: string;
  day: number;
  month: number;
  label: string;
  short: string;
  isWeekend: boolean;
}

export interface TimedPlacement {
  top: number;
  height: number;
  endLabel: string;
}

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

export function buildWeekDays(week: number): WeekDay[] {
  const monday = getSemesterWeekStartDate(week);
  return WEEKDAY_LABELS.map((label, index) => {
    const iso = addDays(monday, index);
    const [, month, day] = iso.split("-").map(Number);
    return { index, iso, day, month, label, short: WEEKDAY_SHORT[index], isWeekend: index >= 5 };
  });
}

/** "10 a 16 de novembro" ou "27 de outubro a 2 de novembro". */
export function formatWeekRange(days: WeekDay[]): string {
  const first = days[0];
  const last = days[days.length - 1];
  if (!first || !last) return "";
  if (first.month === last.month) {
    return `${first.day} a ${last.day} de ${MONTHS_LONG[last.month - 1]}`;
  }
  return `${first.day} de ${MONTHS_LONG[first.month - 1]} a ${last.day} de ${MONTHS_LONG[last.month - 1]}`;
}

/** "Segunda, 10 nov" */
export function formatDayLabel(day: WeekDay): string {
  return `${day.label}, ${day.day} ${MONTHS_SHORT[day.month - 1]}`;
}

export function getDayIndex(dateIso: string, days: WeekDay[]): number {
  return days.findIndex((day) => day.iso === dateIso);
}

function parseMinutes(time?: string): number | null {
  if (!time) return null;
  const match = /^(\d{1,2}):(\d{2})/.exec(time.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function formatMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Entregas e avaliações sem hora vão para a faixa do topo ("Entregas"). */
export function isAllDayAssessment(assessment: DashboardAssessment): boolean {
  return assessment.type === "Entrega de projeto" || parseMinutes(assessment.time) === null;
}

export function getTimedPlacement(assessment: DashboardAssessment): TimedPlacement | null {
  const start = parseMinutes(assessment.time);
  if (start === null) return null;
  const duration = TYPE_DURATION[assessment.type] ?? 60;
  const dayStart = DAY_START_HOUR * 60;
  const dayEnd = DAY_END_HOUR * 60;
  const clampedStart = Math.min(Math.max(start, dayStart), dayEnd - 30);
  const end = Math.min(clampedStart + duration, dayEnd);
  return {
    top: ((clampedStart - dayStart) / 60) * HOUR_HEIGHT + 2,
    height: Math.max(((end - clampedStart) / 60) * HOUR_HEIGHT - 4, 26),
    endLabel: formatMinutes(start + duration),
  };
}

export function getHourLabels(): string[] {
  return Array.from({ length: DAY_END_HOUR - DAY_START_HOUR }, (_, i) =>
    formatMinutes((DAY_START_HOUR + i) * 60)
  );
}

export function getLoadPillTone(level: WeekLoadLevel): "calm" | "mid" | "heavy" {
  if (level === "high") return "heavy";
  if (level === "medium") return "mid";
  return "calm";
}

const WEEKDAY_TITLE = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/** "Seg, 10 nov" */
export function formatWeekdayDate(dateIso: string): string {
  const [y, m, d] = dateIso.split("-").map(Number);
  const weekday = WEEKDAY_TITLE[new Date(Date.UTC(y, (m || 1) - 1, d || 1)).getUTCDay()];
  return `${weekday}, ${d || 1} ${MONTHS_SHORT[(m || 1) - 1]}`;
}
