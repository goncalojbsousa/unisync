import type { DashboardAssessment } from "$lib/dashboard/data";
import type { SelectedUnit } from "$lib/onboarding/catalog";
import type { ProposalItem } from "$lib/proposals/data";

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
  colorVar: string;
}

export const SEMESTER_WEEK_RANGES: readonly SemesterWeekMeta[] = [
  { week: 1, range: "15–21 set.", label: "15–21 setembro" },
  { week: 2, range: "22–28 set.", label: "22–28 setembro" },
  { week: 3, range: "29 set–5 out", label: "29 set. – 5 outubro" },
  { week: 4, range: "6–12 out.", label: "6–12 outubro" },
  { week: 5, range: "13–19 out.", label: "13–19 outubro" },
  { week: 6, range: "20–26 out.", label: "20–26 outubro" },
  { week: 7, range: "27 out–2 nov", label: "27 out. – 2 novembro" },
  { week: 8, range: "3–9 nov.", label: "3–9 novembro" },
  { week: 9, range: "10–16 nov.", label: "10–16 novembro" },
  { week: 10, range: "17–23 nov.", label: "17–23 novembro" },
  { week: 11, range: "24–30 nov.", label: "24–30 novembro" },
  { week: 12, range: "1–7 dez.", label: "1–7 dezembro" },
  { week: 13, range: "8–14 dez.", label: "8–14 dezembro" },
  { week: 14, range: "15–21 dez.", label: "15–21 dezembro" },
  { week: 15, range: "22–28 dez.", label: "22–28 dezembro" },
];

const TRACK_COLOR_VARS = [
  "var(--color-track-1)",
  "var(--color-track-2)",
  "var(--color-track-3)",
  "var(--color-track-4)",
  "var(--color-track-5)",
  "var(--color-track-6)",
  "var(--color-track-7)",
  "var(--color-track-8)",
] as const;

export function getTrackColorVar(index: number): string {
  return TRACK_COLOR_VARS[index % TRACK_COLOR_VARS.length];
}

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

  for (const unit of units) {
    const key = unit.acronym.toUpperCase();
    if (byAcronym.has(key)) continue;
    const index = byAcronym.size;
    byAcronym.set(key, {
      id: unit.unitId,
      acronym: unit.acronym,
      name: unit.name,
      classLabel: unit.className || `${unit.curricularYear}.º ano`,
      isRetake: unit.isRetake,
      colorVar: getTrackColorVar(index),
    });
  }

  for (const item of assessments) {
    const key = item.unitAcronym.toUpperCase();
    if (byAcronym.has(key)) continue;
    const index = byAcronym.size;
    byAcronym.set(key, {
      id: item.unitId || key.toLowerCase(),
      acronym: item.unitAcronym,
      name: item.unitName,
      classLabel: item.classScope,
      isRetake: false,
      colorVar: getTrackColorVar(index),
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

export function getEffectiveAssessmentWeek(
  assessment: DashboardAssessment,
  proposal: ProposalItem | null,
  simulateProposal: boolean
): number {
  if (simulateProposal && proposal && isProposalTargetAssessment(assessment, proposal)) {
    return proposal.proposedWeek;
  }
  return assessment.week;
}
