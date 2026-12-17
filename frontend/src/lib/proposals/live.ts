import type { ProposalItem } from "$lib/proposals/data";
import type { ProposalVotesUpdate } from "$lib/realtime/socket";

/** Aplica uma atualização de votos à lista de propostas (mantém o voto do próprio utilizador). */
export function applyVotesUpdate(
  proposals: ProposalItem[],
  { proposalId, votesFor, votesAgainst, votesAbstain }: ProposalVotesUpdate
): ProposalItem[] {
  return proposals.map((item) =>
    item.id === proposalId ? { ...item, votesFor, votesAgainst, votesAbstain } : item
  );
}
