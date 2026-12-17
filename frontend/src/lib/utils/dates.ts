/** Nomes dos meses em português (minúsculas), indexados de 0 (janeiro) a 11 (dezembro). */
export const MONTHS_LONG_PT = [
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
] as const;

/** Abreviaturas dos meses em português (minúsculas, sem ponto). */
export const MONTHS_SHORT_PT = [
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
] as const;

/** Dias da semana indexados por Date.getUTCDay() (0 = Domingo ... 6 = Sábado). */
export const WEEKDAYS_SUN_PT = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
] as const;

export const WEEKDAYS_SUN_SHORT_PT = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"] as const;
export const WEEKDAYS_SUN_TITLE_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

/** Dias da semana começando na Segunda (0 = Segunda ... 6 = Domingo). */
export const WEEKDAYS_MON_PT = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
] as const;

export const WEEKDAYS_MON_SHORT_PT = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"] as const;
export const WEEKDAYS_MON_INITIAL_PT = ["S", "T", "Q", "Q", "S", "S", "D"] as const;

/** Converte um objeto Date UTC para YYYY-MM-DD. */
export function formatDateIsoUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Cria um Date UTC a partir de YYYY-MM-DD. */
export function parseDateIsoUtc(dateIso: string): Date {
  const [y, m, d] = dateIso.split("-").map(Number);
  return new Date(Date.UTC(y || 1970, (m || 1) - 1, d || 1));
}

/** Soma (ou subtrai) dias a uma data YYYY-MM-DD em UTC. */
export function addDaysIso(dateIso: string, deltaDays: number): string {
  const date = parseDateIsoUtc(dateIso);
  date.setUTCDate(date.getUTCDate() + deltaDays);
  return formatDateIsoUtc(date);
}

/** "09:05" (hora local). */
export function formatClockTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/** "14 novembro" (ou "14 novembro · 11:00" quando a hora é passada). */
export function formatLongDayMonth(dateIso: string, time?: string): string {
  const [, month, day] = dateIso.split("-").map(Number);
  const monthLabel = MONTHS_LONG_PT[(month || 1) - 1] ?? "novembro";
  const base = `${day || 1} ${monthLabel}`;
  return time ? `${base} · ${time}` : base;
}

/** "14 nov." (ou "14 nov. · 11:00" quando a hora é passada). */
export function formatShortDayMonth(dateIso: string, time?: string): string {
  const [, month, day] = dateIso.split("-").map(Number);
  const monthLabel = `${MONTHS_SHORT_PT[(month || 1) - 1] ?? "nov"}.`;
  const base = `${day || 1} ${monthLabel}`;
  return time ? `${base} · ${time}` : base;
}

/** Duração máxima permitida para votações de propostas e eleições (em dias). */
export const MAX_VOTING_DURATION_DAYS = 14;

/** Data de um instante em YYYY-MM-DD, na hora local. */
export function toLocalDateIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

/** "14 nov. · 18:00", a partir de um instante ISO e na hora local. */
export function formatShortDateTime(iso: string): string {
  const date = new Date(iso);
  return formatShortDayMonth(toLocalDateIso(date), formatClockTime(date));
}

/** "14 novembro · 18:00", a partir de um instante ISO e na hora local. */
export function formatLongDateTime(iso: string): string {
  const date = new Date(iso);
  return formatLongDayMonth(toLocalDateIso(date), formatClockTime(date));
}

/** Devolve uma data futura em YYYY-MM-DD (ex.: hoje + 3 dias) para prazos por defeito. */
export function getFutureDateIso(daysAhead: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return toLocalDateIso(date);
}

/** Converte a data e a hora escolhidas (hora local) num instante ISO para enviar à API. */
export function toDeadlineIso(deadlineDate: string, deadlineTime: string): string {
  return new Date(`${deadlineDate}T${deadlineTime}:00`).toISOString();
}

/** Valida data e hora limite de uma votação ou eleição. Devolve mensagem de erro ou null. */
export function validateVotingDeadline(
  deadlineDate: string,
  deadlineTime: string,
  entityLabel: string
): string | null {
  if (!deadlineDate) {
    return `Indica a data de encerramento da ${entityLabel}.`;
  }
  const deadlineMs = new Date(`${deadlineDate}T${deadlineTime}:00`).getTime();
  const nowMs = Date.now();
  const maxMs = MAX_VOTING_DURATION_DAYS * 86_400_000;

  if (Number.isNaN(deadlineMs) || deadlineMs <= nowMs) {
    return `O prazo da ${entityLabel} tem de ser no futuro.`;
  }
  if (deadlineMs - nowMs > maxMs) {
    return `O prazo máximo da ${entityLabel} é de ${MAX_VOTING_DURATION_DAYS} dias.`;
  }
  return null;
}
