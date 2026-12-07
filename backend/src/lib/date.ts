import { badRequest } from "./errors";

// Todas as datas são tratadas em UTC para evitar desvios de fuso horário

// Início e fim do semestre, usados para calcular a semana de cada data
export const SEMESTER_START_UTC = Date.UTC(2025, 8, 15);
export const SEMESTER_END_UTC = Date.UTC(2025, 11, 28, 23, 59, 59);

// Nomes curtos dos meses e nomes dos dias para mostrar no frontend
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

// Converte uma data para o formato YYYY-MM-DD
export function toDateIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Converte uma data para a hora no formato HH:MM
export function toTimeString(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

// Formatos aceites nos pedidos: data YYYY-MM-DD e hora HH:MM (a hora pode vir vazia)
export const DATE_PATTERN = "^\\d{4}-\\d{2}-\\d{2}$";
export const TIME_PATTERN = "^\\d{2}:\\d{2}$";
export const OPTIONAL_TIME_PATTERN = "^(\\d{2}:\\d{2})?$";

function isValidDateIso(dateIso: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

function isValidTimeString(time: string): boolean {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return false;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

// Junta uma data YYYY-MM-DD e uma hora HH:MM numa data UTC válida
export function parseUtcDateTime(dateIso: string, time: string): Date {
  if (!isValidDateIso(dateIso)) {
    throw badRequest("INVALID_DATE", `Data inválida: "${dateIso}".`);
  }
  if (!isValidTimeString(time)) {
    throw badRequest("INVALID_TIME", `Hora inválida: "${time}".`);
  }
  return new Date(`${dateIso}T${time}:00.000Z`);
}

// Igual ao anterior mas a hora é opcional (sem hora guarda 12:00 e marca hasTime como false)
export function parseDateAndOptionalTime(
  dateIso: string,
  time?: string
): { date: Date; hasTime: boolean } {
  const trimmedTime = time?.trim();
  if (trimmedTime) return { date: parseUtcDateTime(dateIso, trimmedTime), hasTime: true };
  return { date: parseUtcDateTime(dateIso, "12:00"), hasTime: false };
}

// Duração máxima permitida para votações de propostas e eleições de delegado (14 dias)
export const MAX_VOTING_DURATION_DAYS = 14;
export const MAX_VOTING_DURATION_MS = MAX_VOTING_DURATION_DAYS * 86_400_000;

// Valida se o prazo limite de uma votação/eleição está no futuro e dentro do limite máximo
export function assertValidVotingDeadline(
  deadlineDate: string,
  deadlineTime: string,
  entityLabel: string
): Date {
  const deadlineAt = parseUtcDateTime(deadlineDate, deadlineTime);
  const nowMs = Date.now();
  if (deadlineAt.getTime() <= nowMs) {
    throw badRequest("INVALID_DEADLINE", `O prazo da ${entityLabel} tem de ser no futuro.`);
  }
  if (deadlineAt.getTime() - nowMs > MAX_VOTING_DURATION_MS) {
    throw badRequest(
      "DEADLINE_TOO_FAR",
      `O prazo máximo de uma ${entityLabel} é de ${MAX_VOTING_DURATION_DAYS} dias a partir de agora.`
    );
  }
  return deadlineAt;
}

// Calcula a semana do semestre (1 a 15) a partir de uma data YYYY-MM-DD
export function getSemesterWeekFromDateIso(dateIso: string): number {
  if (!isValidDateIso(dateIso)) {
    throw badRequest("INVALID_DATE", `Data inválida: "${dateIso}".`);
  }
  const targetUtc = Date.parse(`${dateIso}T00:00:00.000Z`);
  const diffDays = Math.floor((targetUtc - SEMESTER_START_UTC) / 86_400_000);
  const week = Math.floor(diffDays / 7) + 1;
  return Math.min(15, Math.max(1, week));
}

// Texto da última atualização: "hoje, 14:30" ou "12 out, 14:30"
export function formatUpdatedLabel(date: Date): string {
  const now = new Date();
  const isSameUtcDay =
    date.getUTCFullYear() === now.getUTCFullYear() &&
    date.getUTCMonth() === now.getUTCMonth() &&
    date.getUTCDate() === now.getUTCDate();
  const time = toTimeString(date);
  if (isSameUtcDay) return `hoje, ${time}`;
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = MONTHS_PT[date.getUTCMonth()].toLowerCase();
  return `${day} ${month}, ${time}`;
}
