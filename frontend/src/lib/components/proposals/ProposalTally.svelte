<script lang="ts">
  import {
    getProposalMinQuorumVotes,
    getProposalTotalVotes,
    type ProposalItem,
  } from "$lib/proposals/data";

  interface Props {
    proposal: ProposalItem;
    label: string;
  }

  let { proposal, label }: Props = $props();

  const totalVotes = $derived(getProposalTotalVotes(proposal));
  const eligible = $derived(Math.max(1, proposal.eligibleVotersCount));
  const participation = $derived(Math.round((totalVotes / eligible) * 100));
  const share = (votes: number) => `${Math.min(100, (votes / eligible) * 100)}%`;
</script>

<div class="tally">
  <div class="tally-h num">
    <span>{label}</span>
    <span><b>{totalVotes}</b> / {proposal.eligibleVotersCount} ({participation}%)</span>
  </div>
  <div
    class="track"
    role="img"
    aria-label={`${proposal.votesFor} a favor, ${proposal.votesAgainst} contra, ${proposal.votesAbstain} abstenções, de ${proposal.eligibleVotersCount} alunos`}
  >
    <span class="for" style={`width: ${share(proposal.votesFor)};`}></span>
    <span class="against" style={`width: ${share(proposal.votesAgainst)};`}></span>
    <span class="abstain" style={`width: ${share(proposal.votesAbstain)};`}></span>
    <i class="q" style={`left: ${proposal.quorumPercent}%;`}></i>
  </div>
  <p class="num">
    <span>
      <b>{proposal.votesFor}</b> a favor · {proposal.votesAgainst} contra ·
      {proposal.votesAbstain}
      {proposal.votesAbstain === 1 ? "abstenção" : "abstenções"}
    </span>
    <span class="quorum">quórum {getProposalMinQuorumVotes(proposal)}</span>
  </p>
</div>

<style>
  .tally {
    margin-top: 1.375rem;
  }

  .tally-h {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .tally-h b,
  p b {
    color: var(--color-text);
  }

  .track {
    position: relative;
    display: flex;
    gap: 2px;
    height: 6px;
    margin-top: 0.625rem;
    border-radius: 2px;
    background-color: var(--color-border);
  }

  .track span {
    height: 100%;
    border-radius: 1px;
    transition: width 300ms var(--ease-out);
  }

  .track .for {
    background-color: var(--color-load-low);
  }

  .track .against {
    background-color: var(--color-load-high);
  }

  .track .abstain {
    background-color: var(--color-text-decor);
  }

  .track .q {
    position: absolute;
    top: -4px;
    bottom: -4px;
    width: 2px;
    background-color: var(--color-text);
  }

  p {
    display: flex;
    justify-content: space-between;
    gap: var(--space-3);
    margin: 0.625rem 0 0;
    font-size: 0.84375rem;
    color: var(--color-text-secondary);
  }

  .quorum {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    white-space: nowrap;
  }
</style>
