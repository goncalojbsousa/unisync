export const SEMESTER_START_UTC = Date.UTC(2025, 8, 15);
export const SEMESTER_END_UTC = Date.UTC(2025, 11, 28, 23, 59, 59);

export const MONTHS_PT = [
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
] as const;

export const WEEKDAYS_PT = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
] as const;

export function toDateIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function toTimeString(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function parseUtcDateTime(dateIso: string, time = "10:00"): Date {
  const [y, m, d] = dateIso.split("-").map(Number);
  const [hh, mm] = (time || "10:00").split(":").map(Number);
  return new Date(Date.UTC(y || 2025, (m || 1) - 1, d || 1, hh || 0, mm || 0));
}

export function parseDateAndOptionalTime(
  dateIso: string,
  time?: string
): { date: Date; hasTime: boolean } {
  const [y, m, d] = dateIso.split("-").map(Number);
  const trimmedTime = time?.trim();
  if (trimmedTime && /^\d{2}:\d{2}$/.test(trimmedTime)) {
    const [hh, mm] = trimmedTime.split(":").map(Number);
    return {
      date: new Date(Date.UTC(y || 2025, (m || 1) - 1, d || 1, hh || 0, mm || 0)),
      hasTime: true,
    };
  }
  return {
    date: new Date(Date.UTC(y || 2025, (m || 1) - 1, d || 1, 12, 0)),
    hasTime: false,
  };
}

export function getSemesterWeekFromDateIso(dateIso: string): number {
  const parts = dateIso.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return 1;
  const targetUtc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  const diffDays = Math.floor((targetUtc - SEMESTER_START_UTC) / 86_400_000);
  const week = Math.floor(diffDays / 7) + 1;
  return Math.min(15, Math.max(1, week));
}

export function formatUpdatedLabel(date: Date): string {
  const now = new Date();
  const isSameUtcDay =
    date.getUTCFullYear() === now.getUTCFullYear() &&
    date.getUTCMonth() === now.getUTCMonth() &&
    date.getUTCDate() === now.getUTCDate();
  const time = toTimeString(date);
  if (isSameUtcDay) return `hoje, ${time}`;
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = (MONTHS_PT[date.getUTCMonth()] ?? "SET").toLowerCase();
  return `${day} ${month}, ${time}`;
}
