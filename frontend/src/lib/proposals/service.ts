import { apiRequest } from "$lib/api/client";
import type { ProposalItem, ProposalVoteChoice } from "$lib/proposals/data";

export async function fetchProposals(): Promise<ProposalItem[]> {
  const response = await apiRequest<ProposalItem[]>("/proposals");
  return response.data;
}

export async function createProposalApi(proposal: ProposalItem): Promise<ProposalItem> {
  const response = await apiRequest<ProposalItem>("/proposals", {
    method: "POST",
    body: JSON.stringify({
      assessmentId: proposal.assessmentId,
      unitAcronym: proposal.unitAcronym,
      unitName: proposal.unitName,
      classScope: proposal.classScope,
      assessmentType: proposal.assessmentType,
      title: proposal.title,
      justification: proposal.justification,
      authorName: proposal.authorName,
      currentDate: proposal.currentDate,
      currentTime: proposal.currentTime,
      proposedDate: proposal.proposedDate,
      proposedTime: proposal.proposedTime,
      deadlineDate: proposal.deadlineDate,
      deadlineTime: proposal.deadlineTime,
      quorumPercent: proposal.quorumPercent,
    }),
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
