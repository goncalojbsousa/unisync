import { getCollections } from "../../db/collections";
import type { ProposalDoc, ProposalStatus, ProposalVoteDoc } from "../../db/models";
import { getClosingNoticeLimit } from "../../lib/date";
import { io } from "../../ws/socket";
import { notifyEnrolledUsers } from "../notifications/notifications.service";

// Calcula o resultado de uma votação encerrada (abstenções contam na participação)
function getVotingResult(doc: ProposalDoc, votes: ProposalVoteDoc[]): ProposalStatus {
  const participation = (votes.length / Math.max(1, doc.eligibleVotersCount)) * 100;
  if (participation < doc.quorumPercent) return "expired";

  const votesFor = votes.filter((vote) => vote.choice === "for").length;
  const votesAgainst = votes.filter((vote) => vote.choice === "against").length;
  return votesFor > votesAgainst ? "approved" : "rejected";
}

function formatProposalOutcome(status: ProposalStatus): string {
  if (status === "approved") return "aprovada pela turma";
  if (status === "rejected") return "rejeitada pela turma";
  return "encerrada sem quórum";
}

// Fecha a votação com os votos atuais (não faz nada se já tiver sido fechada entretanto)
export async function finalizeOpenProposal(
  doc: ProposalDoc,
  excludeUserId?: string
): Promise<void> {
  const c = getCollections();
  const votes = await c.proposalVotes.find({ proposalId: doc._id }).toArray();
  const nextStatus = getVotingResult(doc, votes);
  const result = await c.proposals.updateOne(
    { _id: doc._id, status: "open" },
    { $set: { status: nextStatus, updatedAt: new Date() } }
  );

  if (result.modifiedCount === 0) return;

  io.emit("proposal:closed", {
    proposalId: doc._id.toHexString(),
    status: nextStatus,
  });

  void notifyEnrolledUsers({
    courseUnitId: doc.courseUnitId,
    classScope: doc.classScope,
    excludeUserId,
    prefKey: "classVotes",
    type: "proposal_closed",
    title: `Votação encerrada: ${doc.title}`,
    body: `A proposta foi ${formatProposalOutcome(nextStatus)}.`,
    actionLabel: "Ver resultado",
    actionUrl: "/avaliacoes",
    relatedEntity: { kind: "proposal", id: doc._id.toHexString() },
  }).catch((err) => console.error("[notifications] Erro ao notificar fecho de proposta:", err));
}

// Avisa a turma, uma única vez, quando falta um dia ou menos para a votação fechar
export async function notifyClosingProposals(): Promise<void> {
  const c = getCollections();
  const now = new Date();
  const notNotified = { closingNoticeSentAt: { $exists: false } };
  const closing = await c.proposals
    .find({
      status: "open",
      deadlineAt: { $gt: now, $lte: getClosingNoticeLimit() },
      ...notNotified,
    })
    .toArray();

  for (const doc of closing) {
    const claimed = await c.proposals.updateOne(
      { _id: doc._id, ...notNotified },
      { $set: { closingNoticeSentAt: now } }
    );
    if (claimed.modifiedCount === 0) continue;

    await notifyEnrolledUsers({
      courseUnitId: doc.courseUnitId,
      classScope: doc.classScope,
      prefKey: "classVotes",
      type: "proposal_closing",
      title: `Votação quase a fechar: ${doc.title}`,
      body: "Falta menos de um dia para votares ou mudares o teu voto.",
      actionLabel: "Ver proposta",
      actionUrl: "/avaliacoes",
      relatedEntity: { kind: "proposal", id: doc._id.toHexString() },
    });
  }
}

// Fecha propostas abertas cujo prazo já expirou
export async function closeExpiredProposals(): Promise<void> {
  const expired = await getCollections()
    .proposals.find({ status: "open", deadlineAt: { $lte: new Date() } })
    .toArray();

  for (const doc of expired) {
    await finalizeOpenProposal(doc);
  }
}
