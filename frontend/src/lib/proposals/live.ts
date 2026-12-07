import type { ProposalItem } from "$lib/proposals/data";
import type { ProposalVotesUpdate } from "$lib/realtime/socket";

export type { ProposalVotesUpdate };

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
