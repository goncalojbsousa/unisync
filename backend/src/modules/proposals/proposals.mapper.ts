import type {
  CourseUnitDoc,
  ProposalDoc,
  ProposalStatus,
  ProposalVoteChoice,
  ProposalVoteDoc,
} from "../../db/models";
import { formatClassScope } from "../../lib/academic";
import { formatUpdatedLabel, toDateIso, toTimeString } from "../../lib/date";
import type { FrontendAssessmentType } from "../assessments/assessments.mapper";

export interface ProposalDto {
  id: string;
  assessmentId?: string;
  unitAcronym: string;
  unitName: string;
  classScope: string;
  assessmentType: FrontendAssessmentType;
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

export interface CreateProposalInput {
  assessmentId?: string;
  unitAcronym: string;
  unitName?: string;
  classScope: string;
  assessmentType: string;
  title?: string;
  justification: string;
  authorName?: string;
  currentDate: string;
  currentTime?: string;
  proposedDate: string;
  proposedTime?: string;
  deadlineDate: string;
  deadlineTime?: string;
  quorumPercent?: number;
}

export function getShortTypeLabel(type: string): string {
  if (type === "Teste escrito" || type === "Teste prático") return "teste";
  if (type === "Entrega de projeto") return "projeto";
  return type.toLowerCase();
}

function buildRemainingLabel(doc: ProposalDoc): string {
  if (doc.status !== "open") return "Encerrada";
  const diffMs = doc.deadlineAt.getTime() - Date.now();
  if (diffMs <= 0) return "Prazo a encerrar";
  const diffDays = Math.ceil(diffMs / 86_400_000);
  if (diffDays === 1) return "Falta 1 dia";
  return `Faltam ${diffDays} dias`;
}

function buildNextStepText(doc: ProposalDoc, unitAcronym: string): string {
  if (doc.status === "confirmed_by_teacher") {
    return "Alteração confirmada pelo docente e refletida no calendário oficial.";
  }
  if (doc.status === "rejected") {
    return "A turma preferiu manter a data original.";
  }
  if (doc.status === "declined_by_teacher") {
    return "O docente manteve a data original.";
  }
  return `A delegada reúne o resultado e leva a proposta ao docente de ${unitAcronym}.`;
}

export function toProposalDto(
  doc: ProposalDoc,
  unit: CourseUnitDoc | undefined,
  votes: ProposalVoteDoc[],
  actorId: string
): ProposalDto {
  let votesFor = 0;
  let votesAgainst = 0;
  let votesAbstain = 0;
  let userVote: ProposalVoteChoice | null = null;

  for (const vote of votes) {
    if (vote.choice === "for") votesFor += 1;
    else if (vote.choice === "against") votesAgainst += 1;
    else if (vote.choice === "abstain") votesAbstain += 1;

    if (vote.userId === actorId) {
      userVote = vote.choice;
    }
  }

  const unitAcronym = unit?.acronym ?? "UC";
  const unitName = unit?.name ?? unitAcronym;

  return {
    id: doc._id.toHexString(),
    assessmentId: doc.assessmentId.toHexString(),
    unitAcronym,
    unitName,
    classScope: formatClassScope(doc.classScope),
    assessmentType: (doc.assessmentType as FrontendAssessmentType) || "Teste escrito",
    title: doc.title,
    justification: doc.justification,
    authorName: doc.authorName || "Delegada",
    authorRole: doc.authorRole || "Delegada",
    currentDate: toDateIso(doc.currentDate),
    currentTime: toTimeString(doc.currentDate),
    currentWeek: doc.currentWeekNumber,
    proposedDate: toDateIso(doc.proposedDate),
    proposedTime: toTimeString(doc.proposedDate),
    proposedWeek: doc.proposedWeekNumber,
    deadlineDate: toDateIso(doc.deadlineAt),
    deadlineTime: toTimeString(doc.deadlineAt),
    remainingLabel: buildRemainingLabel(doc),
    quorumPercent: doc.quorumPercent,
    eligibleVotersCount: doc.eligibleVotersCount,
    votesFor,
    votesAgainst,
    votesAbstain,
    userVote,
    status: doc.status,
    lastUpdatedLabel: formatUpdatedLabel(doc.updatedAt),
    nextStepText: buildNextStepText(doc, unitAcronym),
    teacherDecisionNote: doc.teacherDecision?.note,
  };
}
