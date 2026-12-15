import { getSemesterWeek, isInSemester } from "@unisync/shared/semester";
import { badRequest } from "./errors";

// As datas das avaliações guardam a hora da aula em UTC, para nunca mudarem com o fuso horário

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
export const OPTIONAL_TIME_PATTERN = "^(\\d{2}:\\d{2})?$";

function isValidDateIso(dateIso: string): boolean {
  const date = new Date(`${dateIso}T00:00:00.000Z`);
  // a comparação rejeita dias que não existem, como 30 de fevereiro
  return !Number.isNaN(date.getTime()) && toDateIso(date) === dateIso;
}

function isValidTimeString(time: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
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
const MAX_VOTING_DURATION_DAYS = 14;
const MAX_VOTING_DURATION_MS = MAX_VOTING_DURATION_DAYS * 86_400_000;

// Valida se o prazo limite de uma votação/eleição está no futuro e dentro do limite máximo
// O prazo chega como instante ISO, já convertido da hora local de quem o escolheu
export function assertValidVotingDeadline(deadlineIso: string, entityLabel: string): Date {
  const deadlineAt = new Date(deadlineIso);
  const nowMs = Date.now();
  if (Number.isNaN(deadlineAt.getTime())) {
    throw badRequest("INVALID_DEADLINE", `O prazo da ${entityLabel} não é uma data válida.`);
  }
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

// Devolve a semana do semestre de uma data YYYY-MM-DD, que tem de pertencer ao semestre
export function requireSemesterWeek(dateIso: string): number {
  if (!isValidDateIso(dateIso)) {
    throw badRequest("INVALID_DATE", `Data inválida: "${dateIso}".`);
  }
  if (!isInSemester(dateIso)) {
    throw badRequest(
      "DATE_OUTSIDE_SEMESTER",
      "A data tem de estar dentro do semestre e fora da pausa letiva."
    );
  }
  return getSemesterWeek(dateIso);
}

// Antecedência do aviso de que uma votação ou eleição vai fechar (um dia)
const CLOSING_NOTICE_MS = 86_400_000;

// Limite até ao qual um prazo conta como "quase a fechar"
export function getClosingNoticeLimit(): Date {
  return new Date(Date.now() + CLOSING_NOTICE_MS);
}

// Hora de Portugal no formato "2025-10-12 14:30" (o formato sueco usa esta ordem)
const LISBON_FORMAT = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Lisbon",
  dateStyle: "short",
  timeStyle: "short",
});

// Texto da última atualização: "hoje, 14:30" ou "12 out, 14:30"
export function formatUpdatedLabel(date: Date): string {
  const [dateIso, time] = LISBON_FORMAT.format(date).split(" ");
  if (dateIso === LISBON_FORMAT.format(new Date()).split(" ")[0]) return `hoje, ${time}`;
  const [, month, day] = dateIso.split("-");
  return `${day} ${MONTHS_PT[Number(month) - 1].toLowerCase()}, ${time}`;
}
