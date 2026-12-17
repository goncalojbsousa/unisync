import type { AssessmentType } from "$lib/dashboard/data";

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
  authorImage: string | null;
  currentDate: string;
  currentTime: string;
  currentWeek: number;
  proposedDate: string;
  proposedTime: string;
  proposedWeek: number;
  /** Instante ISO em que a votação fecha. */
  deadlineAt: string;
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

/** Campos enviados à API para abrir uma votação. */
export type NewProposal = Pick<
  ProposalItem,
  | "assessmentId"
  | "title"
  | "justification"
  | "proposedDate"
  | "proposedTime"
  | "deadlineAt"
  | "quorumPercent"
>;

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

/** O docente só decide depois de a turma aprovar a proposta. */
export function canTeacherDecide(proposal: ProposalItem): boolean {
  return proposal.status === "approved";
}

/** Proposta ainda sem desfecho: em votação ou à espera do docente. */
export function isProposalPending(proposal: ProposalItem): boolean {
  return proposal.status === "open" || canTeacherDecide(proposal);
}

export function getVoteChoiceLabel(choice: ProposalVoteChoice | null): string {
  if (choice === "for") return "A favor";
  if (choice === "against") return "Contra";
  if (choice === "abstain") return "Abstenção";
  return "Ainda não votaste";
}

export function formatProposalCountdown(deadlineAt: string, nowMs: number): string {
  const diffMs = Date.parse(deadlineAt) - nowMs;
  if (diffMs <= 0) return "Prazo terminado";

  const totalMinutes = Math.floor(diffMs / 60_000);
  if (totalMinutes < 1) return "Termina em < 1 min";
  if (totalMinutes < 60) return `Termina em ${totalMinutes} min`;

  const totalHours = Math.floor(totalMinutes / 60);
  const remMinutes = totalMinutes % 60;
  if (totalHours < 24) {
    return remMinutes > 0
      ? `Termina em ${totalHours}h ${remMinutes}m`
      : `Termina em ${totalHours}h`;
  }

  const days = Math.floor(totalHours / 24);
  const remHours = totalHours % 24;
  return remHours > 0 ? `Termina em ${days}d ${remHours}h` : `Termina em ${days}d`;
}

export function getProposalTotalVotes(proposal: ProposalItem): number {
  return proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain;
}

export function getProposalMinQuorumVotes(proposal: ProposalItem): number {
  return Math.ceil((proposal.eligibleVotersCount * proposal.quorumPercent) / 100);
}
