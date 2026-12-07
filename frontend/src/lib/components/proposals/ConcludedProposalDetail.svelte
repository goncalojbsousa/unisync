<script lang="ts">
  import ConcludedProposalsList from "$lib/components/proposals/ConcludedProposalsList.svelte";
  import ProposalDeadlineCard from "$lib/components/proposals/ProposalDeadlineCard.svelte";
  import ProposalDetailCard from "$lib/components/proposals/ProposalDetailCard.svelte";
  import ProposalVotingCard from "$lib/components/proposals/ProposalVotingCard.svelte";
  import type { ProposalItem, ProposalVoteChoice } from "$lib/proposals/data";

  interface Props {
    proposals: ProposalItem[];
    selectedId: string | null;
    backLabel?: string;
    onSelect: (id: string) => void;
    onBack: () => void;
    onVote?: (choice: ProposalVoteChoice) => void;
  }

  let {
    proposals,
    selectedId,
    backLabel = "← Voltar às avaliações",
    onSelect,
    onBack,
    onVote = () => {},
  }: Props = $props();

  const activeProposal = $derived(proposals.find((item) => item.id === selectedId) ?? null);
</script>

<div class="concluded">
  <button type="button" class="back" onclick={onBack}>{backLabel}</button>

  <ConcludedProposalsList {proposals} selectedId={activeProposal?.id ?? null} {onSelect} />

  {#if activeProposal}
    <ProposalDetailCard proposal={activeProposal} />
    <div class="bottom-grid">
      <ProposalVotingCard proposal={activeProposal} {onVote} />
      <ProposalDeadlineCard proposal={activeProposal} />
    </div>
  {/if}
</div>

<style>
  .concluded {
    margin-top: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  .back {
    align-self: flex-start;
    padding: 0;
    border: 0;
    background: none;
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    text-decoration: underline;
    text-decoration-color: var(--color-primary);
    text-decoration-thickness: 2px;
    text-underline-offset: 4px;
  }

  .bottom-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-6);
  }

  @media (hover: hover) and (pointer: fine) {
    .back:hover {
      text-decoration-color: var(--color-text);
    }
  }

  @media (min-width: 960px) {
    .bottom-grid {
      grid-template-columns: minmax(0, 1.9fr) minmax(0, 1fr);
    }
  }
</style>
