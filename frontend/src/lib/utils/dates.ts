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
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Cria um Date UTC a partir de YYYY-MM-DD. */
export function parseDateIsoUtc(dateIso: string): Date {
  const [y, m, d] = dateIso.split("-").map(Number);
  return new Date(Date.UTC(y || 2025, (m || 1) - 1, d || 1));
}

/** Soma (ou subtrai) dias a uma data YYYY-MM-DD em UTC. */
export function addDaysIso(dateIso: string, deltaDays: number): string {
  const [y, m, d] = dateIso.split("-").map(Number);
  return formatDateIsoUtc(new Date(Date.UTC(y || 2025, (m || 1) - 1, (d || 1) + deltaDays)));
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

/** Devolve uma data futura em YYYY-MM-DD (ex.: hoje + 3 dias) para prazos por defeito. */
export function getFutureDateIso(daysAhead: number): string {
  const target = new Date(Date.now() + daysAhead * 86_400_000);
  return formatDateIsoUtc(target);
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
  const deadlineMs = new Date(`${deadlineDate}T${deadlineTime || "18:00"}:00Z`).getTime();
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
