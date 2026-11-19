import { type PreviewWeek, SEMESTER_PREVIEW_WEEKS } from "$lib/auth/constants";
import { type AssessmentType, getLoadLevel, getSemesterWeekFromDate } from "$lib/dashboard/data";

export type ProposalStatus =
  "open" | "approved" | "rejected" | "expired" | "confirmed_by_teacher" | "declined_by_teacher";

export type ProposalVoteChoice = "for" | "against" | "abstain";

export interface ProposalItem {
  id: string;
  assessmentId?: string;
  unitAcronym: string;
  unitName: string;
  classScope: string;
  assessmentType: AssessmentType;
  title: string;
  justification: string;
  authorName: string;
  authorRole: string;
  currentDate: string;
  currentTime: string;
  currentWeek: number;
  proposedDate: string;
  proposedTime: string;
  proposedWeek: number;
  deadlineDate: string;
  deadlineTime: string;
  remainingLabel: string;
  quorumPercent: number;
  eligibleVotersCount: number;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
  userVote: ProposalVoteChoice | null;
  status: ProposalStatus;
  lastUpdatedLabel: string;
  nextStepText: string;
  teacherDecisionNote?: string;
}

const MONTHS_SHORT_PT = [
  "jan.",
  "fev.",
  "mar.",
  "abr.",
  "mai.",
  "jun.",
  "jul.",
  "ago.",
  "set.",
  "out.",
  "nov.",
  "dez.",
];

const MONTHS_LONG_PT = [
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
];

export function formatShortProposalDate(dateIso: string, time?: string): string {
  const [, month, day] = dateIso.split("-").map(Number);
  const monthLabel = MONTHS_SHORT_PT[(month || 1) - 1] ?? "nov.";
  const base = `${day || 1} ${monthLabel}`;
  return time ? `${base} · ${time}` : base;
}

export function formatLongProposalDate(dateIso: string, time?: string): string {
  const [, month, day] = dateIso.split("-").map(Number);
  const monthLabel = MONTHS_LONG_PT[(month || 1) - 1] ?? "novembro";
  const base = `${day || 1} ${monthLabel}`;
  return time ? `${base} · ${time}` : base;
}

export function getShortAssessmentTypeLabel(type: AssessmentType): string {
  if (type === "Teste escrito" || type === "Teste prático") return "Teste";
  if (type === "Entrega de projeto") return "Projeto";
  return type;
}

export function getProposalStatusLabel(status: ProposalStatus): string {
  switch (status) {
    case "open":
      return "Votação aberta";
    case "confirmed_by_teacher":
      return "Confirmada pelo docente";
    case "approved":
      return "Aprovada pela turma";
    case "declined_by_teacher":
      return "Recusada pelo docente";
    case "rejected":
      return "Rejeitada";
    case "expired":
      return "Sem quórum";
  }
}

export function getVoteChoiceLabel(choice: ProposalVoteChoice | null): string {
  if (choice === "for") return "A favor";
  if (choice === "against") return "Contra";
  if (choice === "abstain") return "Abstenção";
  return "Ainda não votaste";
}

export function getProposalTotalVotes(proposal: ProposalItem): number {
  return proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain;
}

export function getProposalMinQuorumVotes(proposal: ProposalItem): number {
  return Math.ceil((proposal.eligibleVotersCount * proposal.quorumPercent) / 100);
}

export function simulateProposalWeeks(
  baseWeeks: PreviewWeek[],
  fromWeek: number,
  toWeek: number
): PreviewWeek[] {
  if (fromWeek === toWeek) return baseWeeks;

  return baseWeeks.map((week) => {
    if (week.week === fromWeek) {
      const nextCount = Math.max(0, week.count - 1);
      return { ...week, count: nextCount, level: getLoadLevel(nextCount) };
    }
    if (week.week === toWeek) {
      const nextCount = week.count + 1;
      return { ...week, count: nextCount, level: getLoadLevel(nextCount) };
    }
    return week;
  });
}

export function buildBaselineSimulatorWeeks(
  personalWeeks: PreviewWeek[],
  proposal: ProposalItem
): PreviewWeek[] {
  const hasAnyAssessment = personalWeeks.some((w) => w.count > 0);
  if (hasAnyAssessment) {
    return personalWeeks;
  }

  return SEMESTER_PREVIEW_WEEKS.map(({ week, count }) => {
    const adjusted = week === proposal.currentWeek ? Math.max(1, count) : count;
    return {
      week,
      count: adjusted,
      level: getLoadLevel(adjusted),
    };
  });
}

export function createNewProposal(input: {
  assessmentId?: string;
  unitAcronym: string;
  unitName: string;
  classScope: string;
  assessmentType: AssessmentType;
  currentDate: string;
  currentTime: string;
  proposedDate: string;
  proposedTime: string;
  justification: string;
  deadlineDate: string;
  deadlineTime: string;
  quorumPercent: number;
  authorName: string;
}): ProposalItem {
  const currentWeek = getSemesterWeekFromDate(input.currentDate);
  const proposedWeek = getSemesterWeekFromDate(input.proposedDate);
  const typeShort = getShortAssessmentTypeLabel(input.assessmentType).toLowerCase();

  return {
    id: `prop-${Date.now()}`,
    assessmentId: input.assessmentId,
    unitAcronym: input.unitAcronym,
    unitName: input.unitName,
    classScope: input.classScope,
    assessmentType: input.assessmentType,
    title: `Mover ${typeShort} de ${input.unitAcronym} da semana ${currentWeek} para a ${proposedWeek}`,
    justification: input.justification.trim(),
    authorName: input.authorName,
    authorRole: "Delegada",
    currentDate: input.currentDate,
    currentTime: input.currentTime,
    currentWeek,
    proposedDate: input.proposedDate,
    proposedTime: input.proposedTime,
    proposedWeek,
    deadlineDate: input.deadlineDate,
    deadlineTime: input.deadlineTime,
    remainingLabel: "Votação recente",
    quorumPercent: input.quorumPercent,
    eligibleVotersCount: 42,
    votesFor: 1,
    votesAgainst: 0,
    votesAbstain: 0,
    userVote: "for",
    status: "open",
    lastUpdatedLabel: "agora mesmo",
    nextStepText: `A delegada reúne o resultado e leva a proposta ao docente de ${input.unitAcronym}.`,
  };
}
