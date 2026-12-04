import { SEMESTER_MAX_DATE, SEMESTER_MIN_DATE } from "$lib/dashboard/timeline";
import { MONTHS_LONG_PT } from "$lib/utils/months";

export interface CalendarMonth {
  year: number;
  month: number; // 1..12
}

interface CalendarDayCell {
  dateIso: string;
  day: number;
  inSemester: boolean;
}

export const CALENDAR_WEEKDAYS = ["S", "T", "Q", "Q", "S", "S", "D"] as const;

export function parseDateMonth(dateIso: string): CalendarMonth {
  const [year, month] = dateIso.split("-").map(Number);
  if (!year || !month) return { year: 2025, month: 11 };
  return { year, month };
}

const MIN_CALENDAR_MONTH = parseDateMonth(SEMESTER_MIN_DATE);
const MAX_CALENDAR_MONTH = parseDateMonth(SEMESTER_MAX_DATE);

export function formatMonthTitle(target: CalendarMonth): string {
  const month = MONTHS_LONG_PT[target.month - 1] ?? "novembro";
  const label = month.charAt(0).toUpperCase() + month.slice(1);
  return `${label} ${target.year}`;
}

export function canStepMonth(target: CalendarMonth, delta: -1 | 1): boolean {
  const next = stepCalendarMonth(target, delta);
  const nextKey = next.year * 12 + next.month;
  const minKey = MIN_CALENDAR_MONTH.year * 12 + MIN_CALENDAR_MONTH.month;
  const maxKey = MAX_CALENDAR_MONTH.year * 12 + MAX_CALENDAR_MONTH.month;
  return nextKey >= minKey && nextKey <= maxKey;
}

export function stepCalendarMonth(target: CalendarMonth, delta: -1 | 1): CalendarMonth {
  const date = new Date(Date.UTC(target.year, target.month - 1 + delta, 1));
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
  };
}

/**
 * Constrói a grelha do mês alinhada de segunda (0) a domingo (6).
 * As células vazias antes do dia 1 são representadas como `null`.
 */
export function buildMonthGrid(target: CalendarMonth): Array<CalendarDayCell | null> {
  const firstDay = new Date(Date.UTC(target.year, target.month - 1, 1));
  const daysInMonth = new Date(Date.UTC(target.year, target.month, 0)).getUTCDate();
  const mondayBasedOffset = (firstDay.getUTCDay() + 6) % 7;

  const cells: Array<CalendarDayCell | null> = Array.from(
    { length: mondayBasedOffset },
    () => null
  );

  for (let day = 1; day <= daysInMonth; day++) {
    const dateIso = `${target.year}-${String(target.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const inSemester = dateIso >= SEMESTER_MIN_DATE && dateIso <= SEMESTER_MAX_DATE;
    cells.push({ dateIso, day, inSemester });
  }

  return cells;
}

export function formatLongDayMonth(dateIso: string): string {
  const [, month, day] = dateIso.split("-").map(Number);
  const monthLabel = MONTHS_LONG_PT[(month || 1) - 1] ?? "novembro";
  return `${day || 1} ${monthLabel}`;
}

export function shiftDateByWeeks(dateIso: string, deltaWeeks: number): string {
  const [year, month, day] = dateIso.split("-").map(Number);
  const shifted = new Date(Date.UTC(year || 2025, (month || 1) - 1, (day || 1) + deltaWeeks * 7));
  const iso = `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}-${String(shifted.getUTCDate()).padStart(2, "0")}`;
  if (iso < SEMESTER_MIN_DATE) return SEMESTER_MIN_DATE;
  if (iso > SEMESTER_MAX_DATE) return SEMESTER_MAX_DATE;
  return iso;
}
