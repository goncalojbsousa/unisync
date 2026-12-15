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

// proposta como a api a devolve ao frontend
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
  /** foto atual do autor, ou null se nao tiver */
  authorImage: string | null;
  currentDate: string;
  currentTime: string;
  currentWeek: number;
  proposedDate: string;
  proposedTime: string;
  proposedWeek: number;
  /** instante ISO em que a votação fecha */
  deadlineAt: string;
  /** texto do tempo que falta, por exemplo faltam 3 dias */
  remainingLabel: string;
  quorumPercent: number;
  eligibleVotersCount: number;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
  /** voto do utilizador que fez o pedido, ou null se ainda nao votou */
  userVote: ProposalVoteChoice | null;
  status: ProposalStatus;
  lastUpdatedLabel: string;
  /** frase que explica o que acontece a seguir, conforme o estado */
  nextStepText: string;
  teacherDecisionNote?: string;
}

// dados que o frontend envia para abrir uma proposta
// a uc, a turma e a data atual vem da propria avaliacao
export interface CreateProposalInput {
  assessmentId: string;
  title?: string;
  justification: string;
  proposedDate: string;
  /** vazia mantem a hora atual da avaliacao */
  proposedTime?: string;
  /** instante ISO, já convertido da hora local de quem abre a votação */
  deadlineAt: string;
  quorumPercent?: number;
}

// nome curto do tipo para usar em frases, por exemplo teste ou projeto
export function getShortTypeLabel(type: string): string {
  if (type === "Teste escrito" || type === "Teste prático") return "teste";
  if (type === "Entrega de projeto") return "projeto";
  return type.toLowerCase();
}

// texto do tempo que falta ate ao fim da votacao (arredonda os dias para cima)
function buildRemainingLabel(doc: ProposalDoc): string {
  if (doc.status !== "open") return "Encerrada";
  const diffMs = doc.deadlineAt.getTime() - Date.now();
  if (diffMs <= 0) return "Prazo a encerrar";
  const diffDays = Math.ceil(diffMs / 86_400_000);
  if (diffDays === 1) return "Falta 1 dia";
  return `Faltam ${diffDays} dias`;
}

// frase do proximo passo para cada estado da proposta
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
  if (doc.status === "approved") {
    return `A turma aprovou a alteração. Aguarda a decisão do docente de ${unitAcronym}.`;
  }
  if (doc.status === "expired") {
    return "A votação terminou sem atingir o quórum. A data mantém-se.";
  }
  return `A delegação da turma reúne o resultado e leva a proposta ao docente de ${unitAcronym}.`;
}

// converte a proposta da base de dados no formato do frontend
// conta os votos e descobre o voto de quem fez o pedido
export function toProposalDto(
  doc: ProposalDoc,
  unit: CourseUnitDoc | undefined,
  votes: ProposalVoteDoc[],
  actorId: string,
  authorImage: string | null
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
    assessmentType: doc.assessmentType as FrontendAssessmentType,
    title: doc.title,
    justification: doc.justification,
    authorName: doc.authorName,
    authorRole: doc.authorRole,
    authorImage,
    currentDate: toDateIso(doc.currentDate),
    currentTime: toTimeString(doc.currentDate),
    currentWeek: doc.currentWeekNumber,
    proposedDate: toDateIso(doc.proposedDate),
    proposedTime: toTimeString(doc.proposedDate),
    proposedWeek: doc.proposedWeekNumber,
    deadlineAt: doc.deadlineAt.toISOString(),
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
