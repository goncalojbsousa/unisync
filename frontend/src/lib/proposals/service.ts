import { apiRequest } from "$lib/api/client";
import type { NewProposal, ProposalItem, ProposalVoteChoice } from "$lib/proposals/data";

export async function fetchProposals(): Promise<ProposalItem[]> {
  const response = await apiRequest<ProposalItem[]>("/proposals");
  return response.data;
}

export async function createProposalApi(proposal: NewProposal): Promise<ProposalItem> {
  const response = await apiRequest<ProposalItem>("/proposals", {
    method: "POST",
    body: JSON.stringify(proposal),
  });
  return response.data;
}

export async function voteProposalApi(
  id: string,
  choice: ProposalVoteChoice
): Promise<ProposalItem> {
  const response = await apiRequest<ProposalItem>(`/proposals/${id}/vote`, {
    method: "PUT",
    body: JSON.stringify({ choice }),
  });
  return response.data;
}

export async function closeProposalApi(id: string): Promise<ProposalItem> {
  const response = await apiRequest<ProposalItem>(`/proposals/${id}/close`, {
    method: "POST",
  });
  return response.data;
}

export async function decideProposalApi(
  id: string,
  approved: boolean,
  note?: string
): Promise<ProposalItem> {
  const response = await apiRequest<ProposalItem>(`/proposals/${id}/decision`, {
    method: "POST",
    body: JSON.stringify({ approved, ...(note?.trim() ? { note: note.trim() } : {}) }),
  });
  return response.data;
}
