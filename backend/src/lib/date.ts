// todas as datas sao tratadas em utc para nao haver desvios de fuso horario

// inicio e fim do semestre, usados para calcular a semana de cada data
export const SEMESTER_START_UTC = Date.UTC(2025, 8, 15);
export const SEMESTER_END_UTC = Date.UTC(2025, 11, 28, 23, 59, 59);

// nomes curtos dos meses e nomes dos dias para mostrar no frontend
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

// converte uma data para o formato yyyy-mm-dd
export function toDateIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// converte uma data para a hora no formato hh:mm
export function toTimeString(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

// formatos aceites nos pedidos: data yyyy-mm-dd e hora hh:mm (a hora pode vir vazia)
// as rotas validam o formato, por isso as funcoes abaixo nao precisam de valores por defeito
export const DATE_PATTERN = "^\\d{4}-\\d{2}-\\d{2}$";
export const TIME_PATTERN = "^\\d{2}:\\d{2}$";
export const OPTIONAL_TIME_PATTERN = "^(\\d{2}:\\d{2})?$";

// junta uma data yyyy-mm-dd e uma hora hh:mm numa data utc
export function parseUtcDateTime(dateIso: string, time: string): Date {
  return new Date(`${dateIso}T${time}:00.000Z`);
}

// igual ao anterior mas a hora e opcional
// sem hora guarda o meio dia e marca hasTime como false
export function parseDateAndOptionalTime(
  dateIso: string,
  time?: string
): { date: Date; hasTime: boolean } {
  if (time) return { date: parseUtcDateTime(dateIso, time), hasTime: true };
  return { date: parseUtcDateTime(dateIso, "12:00"), hasTime: false };
}

// calcula a semana do semestre (1 a 15) a partir de uma data yyyy-mm-dd
// datas fora do semestre ficam presas na semana 1 ou 15
export function getSemesterWeekFromDateIso(dateIso: string): number {
  const targetUtc = Date.parse(`${dateIso}T00:00:00.000Z`);
  const diffDays = Math.floor((targetUtc - SEMESTER_START_UTC) / 86_400_000);
  const week = Math.floor(diffDays / 7) + 1;
  return Math.min(15, Math.max(1, week));
}

// texto da ultima atualizacao: hoje, 14:30 ou 12 out, 14:30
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
