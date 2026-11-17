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

const STORAGE_KEY = "unisync.proposals.v1";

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

export const DEFAULT_PROPOSALS: ProposalItem[] = [
  {
    id: "prop-sir-w9-w11",
    unitAcronym: "SIR",
    unitName: "Sistemas de Informação em Rede",
    classScope: "Turma A",
    assessmentType: "Teste escrito",
    title: "Mover o teste de SIR da semana 9 para a 11",
    justification:
      "Temos quatro avaliações na mesma semana. A semana 11 está livre na nossa carga e dá-nos mais tempo para preparar o teste.",
    authorName: "Marta Sousa",
    authorRole: "Delegada",
    currentDate: "2025-11-10",
    currentTime: "10:00",
    currentWeek: 9,
    proposedDate: "2025-11-24",
    proposedTime: "10:00",
    proposedWeek: 11,
    deadlineDate: "2025-11-07",
    deadlineTime: "18:00",
    remainingLabel: "Faltam 2 dias",
    quorumPercent: 50,
    eligibleVotersCount: 42,
    votesFor: 18,
    votesAgainst: 4,
    votesAbstain: 2,
    userVote: "for",
    status: "open",
    lastUpdatedLabel: "hoje, 10:32",
    nextStepText: "A delegada reúne o resultado e leva a proposta à docente de SIR.",
  },
  {
    id: "prop-redes-w7-w8",
    unitAcronym: "RC",
    unitName: "Redes de Computadores",
    classScope: "Todas as turmas",
    assessmentType: "Entrega de projeto",
    title: "Adiar a entrega do projeto de Redes para a semana 8",
    justification:
      "Coincidia com dois testes escritos na semana 7. O adiamento de 5 dias permite concluir os testes em laboratório.",
    authorName: "Marta Sousa",
    authorRole: "Delegada",
    currentDate: "2025-10-29",
    currentTime: "23:59",
    currentWeek: 7,
    proposedDate: "2025-11-04",
    proposedTime: "23:59",
    proposedWeek: 8,
    deadlineDate: "2025-10-24",
    deadlineTime: "18:00",
    remainingLabel: "Encerrada",
    quorumPercent: 50,
    eligibleVotersCount: 42,
    votesFor: 31,
    votesAgainst: 3,
    votesAbstain: 2,
    userVote: "for",
    status: "confirmed_by_teacher",
    lastUpdatedLabel: "24 out., 18:00",
    nextStepText: "Alteração confirmada pelo docente e refletida no calendário oficial.",
    teacherDecisionNote: "Nova data confirmada pelo Prof. Rui Almeida para 4 de novembro.",
  },
  {
    id: "prop-bd-w6-w5",
    unitAcronym: "BD",
    unitName: "Bases de Dados",
    classScope: "Turma B",
    assessmentType: "Mini-teste",
    title: "Antecipar o mini-teste de Bases de Dados para a semana 5",
    justification:
      "Distribuir melhor os mini-testes antes da fase intermédia de entregas de projeto.",
    authorName: "Marta Sousa",
    authorRole: "Delegada",
    currentDate: "2025-10-22",
    currentTime: "14:00",
    currentWeek: 6,
    proposedDate: "2025-10-15",
    proposedTime: "14:00",
    proposedWeek: 5,
    deadlineDate: "2025-10-10",
    deadlineTime: "18:00",
    remainingLabel: "Encerrada",
    quorumPercent: 50,
    eligibleVotersCount: 42,
    votesFor: 9,
    votesAgainst: 19,
    votesAbstain: 4,
    userVote: "against",
    status: "rejected",
    lastUpdatedLabel: "10 out., 18:00",
    nextStepText: "A turma preferiu manter a data original de 22 de outubro.",
  },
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

export function castProposalVote(
  proposal: ProposalItem,
  nextChoice: ProposalVoteChoice
): ProposalItem {
  if (proposal.status !== "open" || proposal.userVote === nextChoice) {
    return proposal;
  }

  let votesFor = proposal.votesFor;
  let votesAgainst = proposal.votesAgainst;
  let votesAbstain = proposal.votesAbstain;

  if (proposal.userVote === "for") votesFor = Math.max(0, votesFor - 1);
  if (proposal.userVote === "against") votesAgainst = Math.max(0, votesAgainst - 1);
  if (proposal.userVote === "abstain") votesAbstain = Math.max(0, votesAbstain - 1);

  if (nextChoice === "for") votesFor += 1;
  if (nextChoice === "against") votesAgainst += 1;
  if (nextChoice === "abstain") votesAbstain += 1;

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");

  return {
    ...proposal,
    votesFor,
    votesAgainst,
    votesAbstain,
    userVote: nextChoice,
    lastUpdatedLabel: `hoje, ${hh}:${mm}`,
  };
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

  // Fallback demonstrativo quando o utilizador ainda não registou avaliações locais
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

export function loadProposals(): ProposalItem[] {
  if (typeof window === "undefined") return DEFAULT_PROPOSALS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROPOSALS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as ProposalItem[])
      : DEFAULT_PROPOSALS;
  } catch {
    return DEFAULT_PROPOSALS;
  }
}

export function saveProposals(items: ProposalItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
