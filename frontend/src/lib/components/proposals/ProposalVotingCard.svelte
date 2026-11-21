<script lang="ts">
  import {
    getProposalMinQuorumVotes,
    getProposalTotalVotes,
    getVoteChoiceLabel,
    type ProposalItem,
    type ProposalVoteChoice,
  } from "$lib/proposals/data";

  interface Props {
    proposal: ProposalItem;
    onVote: (choice: ProposalVoteChoice) => void;
  }

  let { proposal, onVote }: Props = $props();

  const totalVotes = $derived(getProposalTotalVotes(proposal));
  const minQuorumVotes = $derived(getProposalMinQuorumVotes(proposal));
  const quorumReached = $derived(totalVotes >= minQuorumVotes);
  const participationPercent = $derived(
    proposal.eligibleVotersCount > 0
      ? Math.round((totalVotes / proposal.eligibleVotersCount) * 100)
      : 0
  );
  const forPercent = $derived(
    totalVotes > 0 ? Math.round((proposal.votesFor / totalVotes) * 100) : 0
  );
  const forBarWidth = $derived(totalVotes > 0 ? (proposal.votesFor / totalVotes) * 100 : 0);
  const otherBarWidth = $derived(
    totalVotes > 0 ? ((proposal.votesAgainst + proposal.votesAbstain) / totalVotes) * 100 : 0
  );
  const isOpen = $derived(proposal.status === "open");

  const voteOptions: { choice: ProposalVoteChoice; label: string }[] = [
    { choice: "for", label: "A favor" },
    { choice: "against", label: "Contra" },
    { choice: "abstain", label: "Abstenção" },
  ];
</script>

<section class="voting-card" aria-label="Votação da turma">
  <div class="header-row">
    <h2 class="card-title">Votação da turma</h2>
    <span class="quorum-pill" class:reached={quorumReached}>
      {quorumReached ? "Quórum atingido" : "Quórum por atingir"}
    </span>
  </div>

  <div class="tally-block">
    <strong class="tally-count">{totalVotes} de {proposal.eligibleVotersCount}</strong>
    <p class="tally-meta">
      Mínimo de {minQuorumVotes} votos ({proposal.quorumPercent}%). Participação atual:
      {participationPercent}%.
    </p>
  </div>

  <div
    class="progress-track"
    role="img"
    aria-label="{proposal.votesFor} a favor, {proposal.votesAgainst} contra e {proposal.votesAbstain} abstenções"
  >
    <span class="bar-for" style="width: {forBarWidth}%"></span>
    <span class="bar-other" style="width: {otherBarWidth}%"></span>
  </div>

  <p class="breakdown">
    {proposal.votesFor} a favor ({forPercent}%) · {proposal.votesAgainst} contra ·
    {proposal.votesAbstain} {proposal.votesAbstain === 1 ? "abstenção" : "abstenções"}
  </p>

  <div class="vote-section">
    <p class="your-vote">O teu voto: <strong>{getVoteChoiceLabel(proposal.userVote)}</strong></p>

    <div class="vote-actions" role="group" aria-label="Escolher voto">
      {#each voteOptions as option (option.choice)}
        {@const isSelected = proposal.userVote === option.choice}
        <button
          type="button"
          class="vote-btn"
          class:selected={isSelected}
          aria-pressed={isSelected}
          disabled={!isOpen}
          onclick={() => onVote(option.choice)}
        >
          {#if isSelected}
            <span aria-hidden="true">✓</span>
          {/if}
          <span>{option.label}</span>
        </button>
      {/each}
    </div>

    <p class="vote-helper">
      {#if !isOpen}
        Votação encerrada · Já não é possível alterar o voto.
      {:else if proposal.userVote}
        Voto registado · Podes alterá-lo até ao fim do prazo.
      {:else}
        Escolhe uma opção para registares o teu voto. Podes alterá-lo até ao fim do prazo.
      {/if}
    </p>
  </div>
</section>

<style>
  .voting-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .header-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-text);
  }

  .quorum-pill {
    padding: 0.3rem 0.65rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 700;
  }

  .quorum-pill.reached {
    background-color: var(--color-info-bg);
    color: var(--color-info-text);
  }

  .tally-block {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .tally-count {
    font-size: var(--text-xl);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--color-text);
  }

  .tally-meta {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .progress-track {
    width: 100%;
    height: 0.55rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    overflow: hidden;
    display: flex;
  }

  .bar-for {
    background-color: var(--color-hero-bg);
    height: 100%;
    transition: width var(--transition-fast);
  }

  .bar-other {
    background-color: var(--color-primary);
    height: 100%;
    transition: width var(--transition-fast);
  }

  .breakdown {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .vote-section {
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .your-vote {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text);
  }

  .vote-actions {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-2);
  }

  .vote-btn {
    min-height: 2.5rem;
    padding: 0 var(--space-4);
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface-card);
    box-shadow: var(--shadow-tactile-xs);
    color: var(--color-text);
    font-size: var(--text-xs);
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    transition:
      transform var(--transition-fast),
      box-shadow var(--transition-fast),
      background-color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .vote-btn:hover:not(:disabled) {
    background-color: var(--color-surface);
    border-color: var(--color-border-strong);
    transform: translateY(-1px);
    box-shadow: var(--shadow-tactile-sm);
  }

  .vote-btn.selected {
    background-color: var(--color-primary);
    border-color: var(--color-primary-border);
    box-shadow: var(--shadow-tactile-cta);
    color: var(--color-primary-text);
  }

  .vote-btn.selected:hover:not(:disabled) {
    background-color: var(--color-primary-hover);
  }

  .vote-btn:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }

  .vote-helper {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  @media (min-width: 640px) {
    .vote-actions {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>
