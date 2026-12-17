import {
  getSemesterWeek,
  getSemesterWeekStartDate,
  isInSemester,
  SEMESTER_MAX_DATE,
  SEMESTER_MIN_DATE,
} from "@unisync/shared/semester";
import { addDaysIso, MONTHS_LONG_PT } from "$lib/utils/dates";

export interface CalendarMonth {
  year: number;
  month: number; // 1..12
}

interface CalendarDayCell {
  dateIso: string;
  day: number;
  inSemester: boolean;
}

export function parseDateMonth(dateIso: string): CalendarMonth {
  // com a data vazia mostra o início do semestre
  const [year, month] = (dateIso || SEMESTER_MIN_DATE).split("-").map(Number);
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
    const inSemester = isInSemester(dateIso);
    cells.push({ dateIso, day, inSemester });
  }

  return cells;
}

export function shiftDateByWeeks(dateIso: string, deltaWeeks: number): string {
  const weekday = (new Date(dateIso).getUTCDay() + 6) % 7;
  return addDaysIso(getSemesterWeekStartDate(getSemesterWeek(dateIso) + deltaWeeks), weekday);
}
