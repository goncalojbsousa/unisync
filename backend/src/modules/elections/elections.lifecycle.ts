import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { DelegateElectionDoc } from "../../db/models";
import { getDb } from "../../db/mongo";
import { io } from "../../ws/socket";
import { notifyUsers } from "../notifications/notifications.service";

/** Promove o vencedor da eleição para o papel "delegate" na coleção de utilizadores do Better Auth. */
async function assignDelegateRole(winnerUserId: string): Promise<void> {
  const usersCollection = getDb().collection("user");
  const filter = ObjectId.isValid(winnerUserId)
    ? { $or: [{ _id: new ObjectId(winnerUserId) }, { id: winnerUserId }] }
    : { id: winnerUserId };

  const user = await usersCollection.findOne(filter, { projection: { role: 1 } });
  if (!user || user.role === "admin" || user.role === "teacher") return;

  await usersCollection.updateOne(filter, { $set: { role: "delegate", updatedAt: new Date() } });
}

/** Determina o vencedor, encerra a eleição, promove o delegado e notifica os participantes. */
export async function finalizeElection(doc: DelegateElectionDoc): Promise<DelegateElectionDoc> {
  const collections = getCollections();
  const votes = await collections.delegateElectionVotes.find({ electionId: doc._id }).toArray();

  const votesByCandidate = new Map<string, number>();
  for (const vote of votes) {
    votesByCandidate.set(
      vote.candidateUserId,
      (votesByCandidate.get(vote.candidateUserId) ?? 0) + 1
    );
  }

  let winnerUserId: string | undefined;
  let maxVotes = 0;
  for (const candidate of doc.candidates) {
    const candidateVotes = votesByCandidate.get(candidate.userId) ?? 0;
    if (candidateVotes > maxVotes) {
      maxVotes = candidateVotes;
      winnerUserId = candidate.userId;
    }
  }

  const now = new Date();
  const updated = await collections.delegateElections.findOneAndUpdate(
    { _id: doc._id, status: "open" },
    {
      $set: {
        status: "closed",
        ...(winnerUserId ? { winnerUserId } : {}),
        closedAt: now,
        updatedAt: now,
      },
    },
    { returnDocument: "after" }
  );

  if (!updated) return doc;

  if (winnerUserId) {
    await assignDelegateRole(winnerUserId).catch((err) =>
      console.error("[elections] Erro ao atribuir papel de delegado:", err)
    );
  }

  const winner = doc.candidates.find((item) => item.userId === winnerUserId);
  const participantIds = Array.from(
    new Set([
      ...votes.map((vote) => vote.voterId),
      ...doc.candidates.map((candidate) => candidate.userId),
    ])
  );

  void notifyUsers({
    userIds: participantIds,
    prefKey: "classVotes",
    type: "election_closed",
    title: "Eleição do delegado encerrada",
    body: winner
      ? `${winner.name} foi eleito(a) delegado(a) do ${doc.curricularYear}.º ano.`
      : `A eleição do ${doc.curricularYear}.º ano encerrou sem votos registados.`,
    actionLabel: "Ver resultados",
    actionUrl: "/turma",
    relatedEntity: { kind: "election", id: doc._id.toHexString() },
  }).catch((err) => console.error("[elections] Erro ao notificar fecho:", err));

  io.emit("election:closed", { electionId: updated._id.toHexString() });
  return updated;
}

/** Fecha automaticamente eleições cujo prazo já expirou. */
export async function closeExpiredElections(): Promise<void> {
  const expiredElections = await getCollections()
    .delegateElections.find({ status: "open", deadlineAt: { $lte: new Date() } })
    .toArray();

  for (const election of expiredElections) {
    await finalizeElection(election);
  }
}
