import {
  type AssessmentType,
  type DashboardAssessment,
  getSemesterWeekFromDate,
} from "$lib/dashboard/data";
import type { ProposalItem } from "$lib/proposals/data";
import { shiftDateByWeeks } from "$lib/teacher/calendar";

export interface WeekLoadDistribution {
  week: number;
  totalStudents: number;
  calmCount: number;
  moderateCount: number;
  overloadedCount: number;
  overloadedPercent: number;
  afterOverloadedCount: number;
  addedOverloadedCount: number;
}

export interface CandidateComparisonItem {
  dateIso: string;
  week: number;
  beforeOverloaded: number;
  afterOverloaded: number;
  totalStudents: number;
  badge: "current" | "alternative" | "selected";
  badgeLabel: string;
  isSelected: boolean;
}

export function getClassSizeForScope(classScope: string): number {
  const normalized = classScope.trim().toLowerCase();
  if (normalized === "turma a") return 42;
  if (normalized === "turma b") return 38;
  if (normalized === "turma c") return 34;
  return 42;
}

export function getAssessmentNoun(type: AssessmentType): string {
  if (type === "Entrega de projeto") return "projeto";
  if (type === "Apresentação") return "apresentação";
  if (type === "Exame") return "exame";
  return "teste";
}

export function getAssessmentDemonstrative(type: AssessmentType): string {
  return type === "Apresentação" ? "desta apresentação" : `deste ${getAssessmentNoun(type)}`;
}

export function getAssessmentWithArticle(type: AssessmentType): string {
  return type === "Apresentação" ? "a apresentação" : `o ${getAssessmentNoun(type)}`;
}

/**
 * Calcula a distribuição agregada de carga da turma numa semana,
 * excluindo a avaliação selecionada no cenário "agora" para permitir
 * uma comparação equivalente entre semanas.
 */
export function simulateWeekLoad(
  assessments: DashboardAssessment[],
  targetAssessment: DashboardAssessment,
  week: number,
  totalStudents: number
): WeekLoadDistribution {
  const otherAssessmentsCount = assessments.filter(
    (item) => item.id !== targetAssessment.id && item.week === week
  ).length;

  // Frações realistas que incorporam UCs em atraso no calendário pessoal dos estudantes
  let overloadedRatio = 0.05;
  let moderateRatio = 0.22;
  let addedRatio = 0.05;

  if (otherAssessmentsCount >= 4) {
    overloadedRatio = 0.72;
    moderateRatio = 0.2;
    addedRatio = 0.1;
  } else if (otherAssessmentsCount === 3) {
    overloadedRatio = 0.66;
    moderateRatio = 0.24;
    addedRatio = 0.1;
  } else if (otherAssessmentsCount === 2) {
    overloadedRatio = 0.29;
    moderateRatio = 0.43;
    addedRatio = 0.14;
  } else if (otherAssessmentsCount === 1) {
    overloadedRatio = 0.14;
    moderateRatio = 0.29;
    addedRatio = 0.1;
  }

  const overloadedCount = Math.min(totalStudents, Math.round(totalStudents * overloadedRatio));
  const moderateCount = Math.min(
    totalStudents - overloadedCount,
    Math.round(totalStudents * moderateRatio)
  );
  const calmCount = Math.max(0, totalStudents - overloadedCount - moderateCount);
  const addedOverloadedCount = Math.min(
    moderateCount + calmCount,
    Math.max(1, Math.round(totalStudents * addedRatio))
  );
  const afterOverloadedCount = Math.min(totalStudents, overloadedCount + addedOverloadedCount);
  const overloadedPercent =
    totalStudents > 0 ? Math.round((overloadedCount / totalStudents) * 100) : 0;

  return {
    week,
    totalStudents,
    calmCount,
    moderateCount,
    overloadedCount,
    overloadedPercent,
    afterOverloadedCount,
    addedOverloadedCount,
  };
}

/**
 * Constrói até 3 datas candidatas ordenadas cronologicamente:
 * data atual, alternativa intermédia e data candidata selecionada.
 */
export function buildCandidateComparisons(
  assessments: DashboardAssessment[],
  targetAssessment: DashboardAssessment,
  candidateDate: string,
  totalStudents: number
): CandidateComparisonItem[] {
  const currentDate = targetAssessment.date;
  const dates = new Set<string>([currentDate, candidateDate]);

  if (candidateDate === currentDate) {
    dates.add(shiftDateByWeeks(currentDate, 1));
    dates.add(shiftDateByWeeks(currentDate, 2));
  } else {
    const currentWeek = getSemesterWeekFromDate(currentDate);
    const candidateWeek = getSemesterWeekFromDate(candidateDate);
    const weekDiff = candidateWeek - currentWeek;

    if (Math.abs(weekDiff) >= 2) {
      dates.add(shiftDateByWeeks(currentDate, Math.sign(weekDiff)));
    } else {
      dates.add(shiftDateByWeeks(candidateDate, weekDiff >= 0 ? 1 : -1));
    }
  }

  const orderedDates = Array.from(dates)
    .sort((a, b) => a.localeCompare(b))
    .slice(0, 3);

  return orderedDates.map((dateIso) => {
    const week = getSemesterWeekFromDate(dateIso);
    const distribution = simulateWeekLoad(assessments, targetAssessment, week, totalStudents);
    const isSelected = dateIso === candidateDate;
    const isCurrent = dateIso === currentDate;

    let badge: CandidateComparisonItem["badge"] = "alternative";
    let badgeLabel = "Alternativa";

    if (isSelected && !isCurrent) {
      badge = "selected";
      badgeLabel = "Selecionada";
    } else if (isCurrent && !isSelected) {
      badge = "current";
      badgeLabel = "Data atual";
    } else if (isCurrent && isSelected) {
      badge = "selected";
      badgeLabel = "Data atual · Selecionada";
    }

    return {
      dateIso,
      week,
      beforeOverloaded: distribution.overloadedCount,
      afterOverloaded: distribution.afterOverloadedCount,
      totalStudents,
      badge,
      badgeLabel,
      isSelected,
    };
  });
}

export function formatCurrentTime(now: Date = new Date()): string {
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function orderProposalsForTeacher(
  proposals: ProposalItem[],
  selectedAssessment: DashboardAssessment | null
): ProposalItem[] {
  const score = (item: ProposalItem) => {
    let points = 0;
    if (selectedAssessment && item.assessmentId === selectedAssessment.id) points += 4;
    else if (selectedAssessment && item.unitAcronym === selectedAssessment.unitAcronym) points += 2;
    if (item.status === "open" || item.status === "approved") points += 1;
    return points;
  };
  return [...proposals].sort((a, b) => score(b) - score(a));
}

/** Distribuição da turma em cada semana de um intervalo (sem contar a avaliação escolhida). */
export function buildWeekRangeDistributions(
  assessments: DashboardAssessment[],
  targetAssessment: DashboardAssessment,
  fromWeek: number,
  toWeek: number,
  totalStudents: number
): WeekLoadDistribution[] {
  const weeks: WeekLoadDistribution[] = [];
  for (let week = fromWeek; week <= toWeek; week++) {
    weeks.push(simulateWeekLoad(assessments, targetAssessment, week, totalStudents));
  }
  return weeks;
}
