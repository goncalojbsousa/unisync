import { getCollections } from "../../db/collections";
import type { ProposalDoc, ProposalStatus, ProposalVoteDoc } from "../../db/models";
import { notFound } from "../../lib/errors";
import type { RequestActor } from "../../plugins/auth.plugin";
import { notifyEnrolledUsers } from "../notifications/notifications.service";
import type { ProposalDto } from "./proposals.mapper";
import { getProposalDto } from "./proposals.service";

// Calcula o resultado de uma votação encerrada (abstenções contam na participação)
export function getVotingResult(doc: ProposalDoc, votes: ProposalVoteDoc[]): ProposalStatus {
  const participation = (votes.length / Math.max(1, doc.eligibleVotersCount)) * 100;
  if (participation < doc.quorumPercent) return "expired";

  const votesFor = votes.filter((vote) => vote.choice === "for").length;
  const votesAgainst = votes.filter((vote) => vote.choice === "against").length;
  return votesFor > votesAgainst ? "approved" : "rejected";
}

// Fecha propostas abertas cujo prazo já expirou
export async function closeExpiredProposals(): Promise<void> {
  const c = getCollections();
  const expired = await c.proposals
    .find({ status: "open", deadlineAt: { $lte: new Date() } })
    .toArray();

  for (const doc of expired) {
    const votes = await c.proposalVotes.find({ proposalId: doc._id }).toArray();
    const nextStatus = getVotingResult(doc, votes);
    const result = await c.proposals.updateOne(
      { _id: doc._id, status: "open" },
      { $set: { status: nextStatus, updatedAt: new Date() } }
    );

    if (result.modifiedCount > 0) {
      const outcomeLabel =
        nextStatus === "approved"
          ? "aprovada pela turma"
          : nextStatus === "rejected"
            ? "rejeitada pela turma"
            : "encerrada sem quórum";

      void notifyEnrolledUsers({
        courseUnitId: doc.courseUnitId,
        classScope: doc.classScope,
        prefKey: "classVotes",
        type: "proposal_closed",
        title: `Votação encerrada: ${doc.title}`,
        body: `A proposta foi ${outcomeLabel}.`,
        actionLabel: "Ver resultado",
        actionUrl: "/avaliacoes",
        relatedEntity: { kind: "proposal", id: doc._id.toHexString() },
      }).catch((err) => console.error("[notifications] Erro ao notificar fecho de proposta:", err));
    }
  }
}

// Guarda a decisão do docente; se aprovar, atualiza data/hora/semana da avaliação e marca-a oficial
export async function decideProposal(
  proposal: ProposalDoc,
  approved: boolean,
  note: string | undefined,
  actor: RequestActor
): Promise<ProposalDto> {
  const c = getCollections();
  const now = new Date();
  const trimmedNote = note?.trim();

  await c.proposals.updateOne(
    { _id: proposal._id },
    {
      $set: {
        status: approved ? "confirmed_by_teacher" : "declined_by_teacher",
        teacherDecision: {
          decidedBy: actor.id,
          approved,
          decidedAt: now,
          ...(trimmedNote ? { note: trimmedNote } : {}),
        },
        updatedAt: now,
      },
    }
  );

  if (approved) {
    await c.assessments.updateOne(
      { _id: proposal.assessmentId },
      {
        $set: {
          date: proposal.proposedDate,
          hasTime: true,
          weekNumber: proposal.proposedWeekNumber,
          status: "official",
          officialConfirmedBy: actor.id,
          officialConfirmedAt: now,
          updatedAt: now,
        },
      }
    );
  }

  const dto = await getProposalDto(proposal._id, actor.id);
  if (!dto) throw notFound("Proposta não encontrada.");

  void notifyEnrolledUsers({
    courseUnitId: proposal.courseUnitId,
    classScope: proposal.classScope,
    excludeUserId: actor.id,
    prefKey: "classVotes",
    type: "proposal_closed",
    title: approved
      ? `Proposta de ${dto.unitAcronym} aprovada pelo docente`
      : `Proposta de ${dto.unitAcronym} recusada pelo docente`,
    body: trimmedNote
      ? `${actor.name}: "${trimmedNote}"`
      : approved
        ? `A nova data proposta em ${dto.unitAcronym} foi confirmada oficialmente.`
        : `A data original em ${dto.unitAcronym} mantém-se inalterada.`,
    actionLabel: "Ver proposta",
    actionUrl: "/avaliacoes",
    relatedEntity: { kind: "proposal", id: proposal._id.toHexString() },
  }).catch((err) => console.error("[notifications] Erro ao notificar decisão docente:", err));

  return dto;
}
