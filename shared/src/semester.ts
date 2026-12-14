/**
 * Semestre letivo em uso, segundo o calendário escolar da ESTG: 16 semanas de aulas
 * e a semana da época normal de exames. A pausa de Natal não conta como semana.
 * Para mudar de semestre basta alterar estes valores e correr `bun run db:seed`:
 * semanas, limites e textos são calculados daqui.
 * As avaliações de exemplo do seed (fixtures.data.ts) têm datas próprias.
 */
export const ACTIVE_SEMESTER = {
  academicYear: "2026/27",
  semester: 1,
  /** Segunda-feira da semana 1. */
  startDate: "2026-09-14",
  weeks: 17,
  /** Pausa letiva: 21 de dezembro a 3 de janeiro, entre as semanas 14 e 15. */
  breakAfterWeek: 14,
  breakWeeks: 2,
} as const;

const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;

export const SEMESTER_WEEKS = ACTIVE_SEMESTER.weeks;
export const SEMESTER_START_UTC = Date.parse(ACTIVE_SEMESTER.startDate);
/** Último segundo do último domingo do semestre. */
export const SEMESTER_END_UTC = getWeekStartUtc(SEMESTER_WEEKS) + WEEK_MS - 1000;

export const SEMESTER_MIN_DATE: string = ACTIVE_SEMESTER.startDate;
export const SEMESTER_MAX_DATE = new Date(SEMESTER_END_UTC).toISOString().slice(0, 10);

/** "1.º semestre" */
export const SEMESTER_LABEL = `${ACTIVE_SEMESTER.semester}.º semestre`;
/** "1.º sem." */
export const SEMESTER_SHORT_LABEL = `${ACTIVE_SEMESTER.semester}.º sem.`;

/** Número de avaliações a partir do qual uma semana é moderada ou sobrecarregada. */
export const MEDIUM_LOAD_COUNT = 2;
export const HIGH_LOAD_COUNT = 4;

function getWeekStartUtc(week: number): number {
  const { breakAfterWeek, breakWeeks } = ACTIVE_SEMESTER;
  const calendarWeek = week > breakAfterWeek ? week + breakWeeks : week;
  return SEMESTER_START_UTC + (calendarWeek - 1) * WEEK_MS;
}

/** Segunda-feira (YYYY-MM-DD) de uma semana do semestre. */
export function getSemesterWeekStartDate(week: number): string {
  const clamped = Math.min(SEMESTER_WEEKS, Math.max(1, Math.floor(week)));
  return new Date(getWeekStartUtc(clamped)).toISOString().slice(0, 10);
}

/** Indica se uma data YYYY-MM-DD pertence a uma semana do semestre (a pausa letiva não conta). */
export function isInSemester(dateIso: string): boolean {
  if (dateIso < SEMESTER_MIN_DATE || dateIso > SEMESTER_MAX_DATE) return false;
  // numa data da pausa, a semana mais próxima só começa depois dela
  return dateIso >= getSemesterWeekStartDate(getSemesterWeek(dateIso));
}

/** Semana do semestre de uma data YYYY-MM-DD; na pausa devolve a seguinte e fora do semestre a mais próxima. */
export function getSemesterWeek(dateIso: string): number {
  const dateMs = Date.parse(dateIso);
  if (Number.isNaN(dateMs)) return 1;
  const { breakAfterWeek, breakWeeks } = ACTIVE_SEMESTER;
  const calendarWeek = Math.floor((dateMs - SEMESTER_START_UTC) / WEEK_MS) + 1;
  const week =
    calendarWeek > breakAfterWeek
      ? Math.max(breakAfterWeek + 1, calendarWeek - breakWeeks)
      : calendarWeek;
  return Math.min(SEMESTER_WEEKS, Math.max(1, week));
}
