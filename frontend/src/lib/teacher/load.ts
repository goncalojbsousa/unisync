import { getSemesterWeek } from "@unisync/shared/semester";
import type { AssessmentType, DashboardAssessment } from "$lib/dashboard/data";
import { canTeacherDecide, type ProposalItem } from "$lib/proposals/data";
import { shiftDateByWeeks } from "$lib/teacher/calendar";

/** Carga da turma numa semana, sem contar a avaliação escolhida. */
export interface WeekLoad {
  week: number;
  totalStudents: number;
  calmCount: number;
  moderateCount: number;
  overloadedCount: number;
  /** Sobrecarregados se a avaliação escolhida passar para esta semana. */
  afterOverloadedCount: number;
}

export interface CandidateComparisonItem {
  dateIso: string;
  week: number;
  beforeOverloaded: number;
  afterOverloaded: number;
  tag: string;
  isSelected: boolean;
}

export function getAssessmentWithArticle(type: AssessmentType): string {
  if (type === "Entrega de projeto") return "o projeto";
  if (type === "Apresentação") return "a apresentação";
  if (type === "Exame") return "o exame";
  return "o teste";
}

/**
 * Constrói até 3 datas candidatas ordenadas cronologicamente:
 * data atual, alternativa intermédia e data candidata selecionada.
 */
export function buildCandidateComparisons(
  weekLoads: WeekLoad[],
  currentDate: string,
  candidateDate: string
): CandidateComparisonItem[] {
  const dates = new Set<string>([currentDate, candidateDate]);

  if (candidateDate === currentDate) {
    dates.add(shiftDateByWeeks(currentDate, 1));
    dates.add(shiftDateByWeeks(currentDate, 2));
  } else {
    const currentWeek = getSemesterWeek(currentDate);
    const candidateWeek = getSemesterWeek(candidateDate);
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
    const week = getSemesterWeek(dateIso);
    const load = weekLoads[week - 1];
    const isSelected = dateIso === candidateDate;
    const isCurrent = dateIso === currentDate;

    let tag = "Alternativa";
    if (isSelected) tag = isCurrent ? "Atual" : "Candidata";
    else if (isCurrent) tag = "Data atual";

    return {
      dateIso,
      week,
      beforeOverloaded: load?.overloadedCount ?? 0,
      afterOverloaded: load?.afterOverloadedCount ?? 0,
      tag,
      isSelected,
    };
  });
}

export function orderProposalsForTeacher(
  proposals: ProposalItem[],
  selectedAssessment: DashboardAssessment | null
): ProposalItem[] {
  const score = (item: ProposalItem) => {
    let points = 0;
    if (selectedAssessment && item.assessmentId === selectedAssessment.id) points += 4;
    else if (selectedAssessment && item.unitAcronym === selectedAssessment.unitAcronym) points += 2;
    if (canTeacherDecide(item)) points += 1;
    return points;
  };
  return [...proposals].sort((a, b) => score(b) - score(a));
}
