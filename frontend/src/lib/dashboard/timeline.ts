import { getSemesterWeekStartDate, SEMESTER_WEEKS } from "@unisync/shared/semester";
import type { DashboardAssessment } from "$lib/dashboard/data";
import type { SelectedUnit } from "$lib/onboarding/catalog";
import type { ProposalItem } from "$lib/proposals/data";
import { addDaysIso, MONTHS_LONG_PT, MONTHS_SHORT_PT, parseDateIsoUtc } from "$lib/utils/dates";

export interface SemesterWeekMeta {
  week: number;
  range: string;
  label: string;
}

export interface TimelineTrack {
  id: string;
  acronym: string;
  name: string;
  classLabel: string;
  isRetake: boolean;
  colors: UcColors;
}

/** Intervalo de dias de cada semana, por exemplo "3–9 nov." e "3–9 novembro". */
function buildWeekMeta(week: number): SemesterWeekMeta {
  const monday = parseDateIsoUtc(getSemesterWeekStartDate(week));
  const sunday = parseDateIsoUtc(addDaysIso(getSemesterWeekStartDate(week), 6));
  const [startDay, endDay] = [monday.getUTCDate(), sunday.getUTCDate()];
  const startMonth = MONTHS_SHORT_PT[monday.getUTCMonth()];
  const endMonth = MONTHS_SHORT_PT[sunday.getUTCMonth()];
  const endMonthLong = MONTHS_LONG_PT[sunday.getUTCMonth()];

  if (startMonth === endMonth) {
    return {
      week,
      range: `${startDay}–${endDay} ${endMonth}.`,
      label: `${startDay}–${endDay} ${endMonthLong}`,
    };
  }
  return {
    week,
    range: `${startDay} ${startMonth}–${endDay} ${endMonth}`,
    label: `${startDay} ${startMonth}. – ${endDay} ${endMonthLong}`,
  };
}

export const SEMESTER_WEEK_RANGES: readonly SemesterWeekMeta[] = Array.from(
  { length: SEMESTER_WEEKS },
  (_, index) => buildWeekMeta(index + 1)
);

export interface UcColors {
  color: string;
  soft: string;
  ink: string;
}

const UC_COLOR_COUNT = 8;

/** Cor, fundo suave e texto de cada UC, por ordem (tokens --uc-N em tokens.css). */
export function getUcColors(index: number): UcColors {
  const n = (Math.abs(Math.floor(index)) % UC_COLOR_COUNT) + 1;
  return { color: `var(--uc-${n})`, soft: `var(--uc-${n}-soft)`, ink: `var(--uc-${n}-ink)` };
}

/** Variáveis CSS locais (--uc, --uc-soft, --uc-ink) para usar no atributo style. */
export function ucStyle(colors: UcColors): string {
  return `--uc: ${colors.color}; --uc-soft: ${colors.soft}; --uc-ink: ${colors.ink};`;
}

/** Datas sugeridas nos formulários: segunda e sexta-feira da semana 11. */
export const DEFAULT_PROPOSAL_DATE = getSemesterWeekStartDate(11);
export const DEFAULT_ASSESSMENT_DATE = addDaysIso(DEFAULT_PROPOSAL_DATE, 4);

export function getSemesterWeekMeta(week: number): SemesterWeekMeta {
  return (
    SEMESTER_WEEK_RANGES.find((item) => item.week === week) ?? {
      week,
      range: `Sem. ${week}`,
      label: `Semana ${week}`,
    }
  );
}

export function buildTimelineTracks(
  units: SelectedUnit[],
  assessments: DashboardAssessment[]
): TimelineTrack[] {
  const byAcronym = new Map<string, TimelineTrack>();

  function addTrack(track: Omit<TimelineTrack, "colors">) {
    const key = track.acronym.toUpperCase();
    if (!byAcronym.has(key)) {
      byAcronym.set(key, { ...track, colors: getUcColors(byAcronym.size) });
    }
  }

  for (const unit of units) {
    addTrack({
      id: unit.unitId,
      acronym: unit.acronym,
      name: unit.name,
      classLabel: unit.className || `${unit.curricularYear}.º ano`,
      isRetake: unit.isRetake,
    });
  }

  for (const item of assessments) {
    addTrack({
      id: item.unitId || item.unitAcronym.toLowerCase(),
      acronym: item.unitAcronym,
      name: item.unitName,
      classLabel: item.classScope,
      isRetake: false,
    });
  }

  return Array.from(byAcronym.values());
}

export function isProposalTargetAssessment(
  assessment: DashboardAssessment,
  proposal: ProposalItem | null
): boolean {
  if (proposal?.status !== "open") return false;
  if (proposal.assessmentId && assessment.id === proposal.assessmentId) return true;
  return (
    assessment.unitAcronym.toUpperCase() === proposal.unitAcronym.toUpperCase() &&
    assessment.week === proposal.currentWeek
  );
}
