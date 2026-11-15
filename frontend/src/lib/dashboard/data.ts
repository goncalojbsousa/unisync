import type { PreviewWeek, WeekLoadLevel } from "$lib/auth/constants";

export type AssessmentStatus = "confirmed" | "official" | "pending" | "contested";

export interface DashboardAssessment {
  id: string;
  day: string;
  month: string;
  unitAcronym: string;
  title: string;
  type: "Teste escrito" | "Teste prático" | "Mini-teste";
  meta: string;
  week: number;
  status: AssessmentStatus;
  statusLabel: string;
}

export interface ActiveProposal {
  id: string;
  title: string;
  description: string;
  votesCast: number;
  votesTotal: number;
  endsLabel: string;
}

function getLoadLevel(count: number): WeekLoadLevel {
  if (count >= 4) return "high";
  if (count >= 2) return "medium";
  return "low";
}

export function buildSemesterWeeks(
  assessments: DashboardAssessment[],
  totalWeeks = 15
): PreviewWeek[] {
  const counts = new Map<number, number>();
  for (const item of assessments) {
    counts.set(item.week, (counts.get(item.week) ?? 0) + 1);
  }

  return Array.from({ length: totalWeeks }, (_, index) => {
    const week = index + 1;
    const count = counts.get(week) ?? 0;
    return {
      week,
      count,
      level: getLoadLevel(count),
    };
  });
}
