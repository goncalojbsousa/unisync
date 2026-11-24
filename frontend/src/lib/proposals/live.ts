import { io } from "socket.io-client";
import { API_URL } from "$lib/config";
import type { ProposalItem } from "$lib/proposals/data";

/** Contagem de votos enviada pelo servidor sempre que alguém vota. */
export interface ProposalVotesUpdate {
  proposalId: string;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
}

/**
 * Liga ao Socket.IO (cookie de sessão Better Auth) e recebe os votos em tempo real.
 * Devolve a função que termina a ligação.
 */
export function subscribeToProposalVotes(
  onUpdate: (update: ProposalVotesUpdate) => void
): () => void {
  const socket = io(API_URL, { path: "/socket.io/", withCredentials: true });
  socket.on("proposal:votes", onUpdate);

  return () => {
    socket.disconnect();
  };
}

/** Aplica uma atualização de votos à lista de propostas (mantém o voto do próprio utilizador). */
export function applyVotesUpdate(
  proposals: ProposalItem[],
  update: ProposalVotesUpdate
): ProposalItem[] {
  return proposals.map((item) =>
    item.id === update.proposalId
      ? {
          ...item,
          votesFor: update.votesFor,
          votesAgainst: update.votesAgainst,
          votesAbstain: update.votesAbstain,
        }
      : item
  );
}
