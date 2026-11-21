<script lang="ts">
  import Button from "$lib/components/ui/Button.svelte";
  import SliderBar from "$lib/components/ui/SliderBar.svelte";
  import {
    formatShortProposalDate,
    getProposalMinQuorumVotes,
    getProposalTotalVotes,
    getVoteChoiceLabel,
    type ProposalItem,
    type ProposalVoteChoice,
  } from "$lib/proposals/data";

  interface Props {
    proposal: ProposalItem | null;
    currentIndex?: number;
    totalCount?: number;
    onPrev?: () => void;
    onNext?: () => void;
    onSelectIndex?: (index: number) => void;
    onVote?: (choice: ProposalVoteChoice) => void;
    onOpenProposal?: () => void;
    onViewConcluded?: () => void;
  }

  let {
    proposal,
    currentIndex = 0,
    totalCount = 0,
    onPrev,
    onNext,
    onSelectIndex,
    onVote,
    onOpenProposal,
    onViewConcluded,
  }: Props = $props();

  const totalVotes = $derived(proposal ? getProposalTotalVotes(proposal) : 0);
  const minQuorum = $derived(proposal ? getProposalMinQuorumVotes(proposal) : 0);
  const quorumReached = $derived(proposal !== null && totalVotes >= minQuorum);

  const forPercent = $derived(
    proposal && totalVotes > 0 ? Math.round((proposal.votesFor / totalVotes) * 100) : 0
  );
  const againstPercent = $derived(
    proposal && totalVotes > 0 ? Math.round((proposal.votesAgainst / totalVotes) * 100) : 0
  );
  const abstainPercent = $derived(
    proposal && totalVotes > 0 ? Math.max(0, 100 - forPercent - againstPercent) : 0
  );
</script>

<aside id="proposta" class="proposal-card" aria-label="Proposta em votação">
  {#if proposal}
    <div class="proposal-top-group">
      <div class="proposal-badges">
        <span class="stamp stamp-amber">Votação aberta</span>
        <span class="stamp">{proposal.authorName} · {proposal.authorRole}</span>
        <span class="stamp">{proposal.remainingLabel}</span>
      </div>

      <h3 class="proposal-title">{proposal.title}</h3>

      <p class="proposal-quote">“{proposal.justification}”</p>

      <div class="move-strip">
        <div class="move-col">
          <span class="m-label">Data atual · Sem. {proposal.currentWeek}</span>
          <strong class="m-val">
            {formatShortProposalDate(proposal.currentDate, proposal.currentTime)}
          </strong>
        </div>
        <span class="move-arrow" aria-hidden="true">→</span>
        <div class="move-col">
          <span class="m-label">Proposta · Sem. {proposal.proposedWeek}</span>
          <strong class="m-val">
            {formatShortProposalDate(proposal.proposedDate, proposal.proposedTime)}
          </strong>
        </div>
      </div>
    </div>

    <div class="proposal-bottom-group">
      <div>
        <div class="vote-header">
          <strong class="vote-big">{totalVotes} de {proposal.eligibleVotersCount}</strong>
          <span class="stamp">{quorumReached ? "Quórum atingido" : `Mín. ${minQuorum} votos`}</span>
        </div>

        <div class="vote-bar" role="img" aria-label={`${forPercent}% a favor`}>
          <div class="vb-for" style={`width: ${forPercent}%;`}></div>
          <div class="vb-against" style={`width: ${againstPercent}%;`}></div>
          <div class="vb-abstain" style={`width: ${abstainPercent}%;`}></div>
        </div>

        <p class="vote-breakdown">
          {proposal.votesFor} a favor ({forPercent}%) · {proposal.votesAgainst} contra ·
          {proposal.votesAbstain} abstenções
        </p>
      </div>

      <div class="vote-section">
        <span class="vote-label">O teu voto: {getVoteChoiceLabel(proposal.userVote)}</span>
        <div class="vote-buttons">
          <button
            type="button"
            class="vote-btn"
            class:is-chosen={proposal.userVote === "for"}
            onclick={() => onVote?.("for")}
          >
            ✓ A favor
          </button>
          <button
            type="button"
            class="vote-btn"
            class:is-chosen={proposal.userVote === "against"}
            onclick={() => onVote?.("against")}
          >
            Contra
          </button>
          <button
            type="button"
            class="vote-btn"
            class:is-chosen={proposal.userVote === "abstain"}
            onclick={() => onVote?.("abstain")}
          >
            Abstenção
          </button>
        </div>
      </div>

      {#if totalCount > 0 && onPrev && onNext}
        <SliderBar
          total={totalCount}
          {currentIndex}
          countLabel={`${currentIndex + 1} / ${totalCount}`}
          ariaLabel="Navegar entre propostas em votação"
          tablistLabel="Selecionar proposta"
          prevLabel="Proposta anterior"
          nextLabel="Próxima proposta"
          itemLabelPrefix="Proposta"
          prevDisabled={totalCount <= 1}
          nextDisabled={totalCount <= 1}
          {onPrev}
          {onNext}
          onSelect={(idx) => onSelectIndex?.(idx)}
        />
      {/if}
    </div>
  {:else}
    <div class="empty-state">
      <strong class="empty-title">Sem propostas em votação</strong>
      <p class="empty-desc">
        Quando existir sobrecarga numa semana, a turma pode abrir uma proposta para sugerir uma data
        alternativa ao docente.
      </p>
      <div class="empty-actions">
        {#if onOpenProposal}
          <Button size="sm" onclick={onOpenProposal}>Abrir votação</Button>
        {/if}
        {#if onViewConcluded}
          <button type="button" class="details-link" onclick={onViewConcluded}>
            Ver propostas concluídas →
          </button>
        {/if}
      </div>
    </div>
  {/if}
</aside>

<style>
  .proposal-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    padding: 1.375rem 1.5rem;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .proposal-top-group,
  .proposal-bottom-group {
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
  }

  .proposal-badges {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .stamp {
    display: inline-flex;
    align-items: center;
    padding: 0.2rem 0.5rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-family: var(--font-mono);
    font-size: 0.62rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }

  .stamp-amber {
    background-color: var(--color-primary-soft);
    color: var(--color-warning);
  }

  .proposal-title {
    margin: 0;
    font-size: 1rem;
    font-weight: 800;
    line-height: 1.3;
    letter-spacing: -0.015em;
    color: var(--color-text);
  }

  .proposal-quote {
    margin: 0;
    font-size: 0.79rem;
    color: var(--color-text-secondary);
    background-color: var(--color-surface-card);
    border-left: 2px solid var(--color-border-strong);
    padding: 0.625rem 0.8125rem;
    border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
    line-height: 1.45;
  }

  .move-strip {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 0.625rem;
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    padding: 0.625rem 0.75rem;
  }

  .move-col {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  .m-label {
    font-family: var(--font-mono);
    font-size: 0.58rem;
    font-weight: 600;
    color: var(--color-text-muted);
    text-transform: uppercase;
  }

  .m-val {
    font-family: var(--font-mono);
    font-size: 0.76rem;
    font-weight: 700;
    color: var(--color-text);
  }

  .move-arrow {
    width: 1.5rem;
    height: 1.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    display: grid;
    place-items: center;
    font-size: 0.72rem;
    color: var(--color-text-secondary);
  }

  .vote-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .vote-big {
    font-family: var(--font-mono);
    font-size: 1.2rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--color-text);
  }

  .vote-bar {
    height: 0.5rem;
    width: 100%;
    margin: 0.5rem 0 0.375rem;
    border-radius: var(--radius-pill);
    overflow: hidden;
    display: flex;
    background-color: var(--color-surface-muted);
  }

  .vb-for {
    background-color: var(--color-text);
    height: 100%;
    transition: width 220ms ease;
  }

  .vb-against {
    background-color: var(--color-primary);
    height: 100%;
    border-left: 1.5px solid var(--color-surface);
    transition: width 220ms ease;
  }

  .vb-abstain {
    background-color: var(--color-border-strong);
    height: 100%;
    border-left: 1.5px solid var(--color-surface);
    transition: width 220ms ease;
  }

  .vote-breakdown {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 0.66rem;
    color: var(--color-text-muted);
  }

  .vote-section {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .vote-label {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 600;
    text-transform: uppercase;
    color: var(--color-text-secondary);
  }

  .vote-buttons {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.5rem;
  }

  .vote-btn {
    padding: 0.45rem 0.375rem;
    font-size: 0.75rem;
    font-weight: 600;
    background-color: var(--color-surface-card);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-tactile-xs);
    transition:
      transform var(--transition-fast),
      box-shadow var(--transition-fast),
      background-color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .vote-btn:hover {
    background-color: var(--color-surface);
    transform: translateY(-1px);
    border-color: var(--color-border-strong);
    box-shadow: var(--shadow-tactile-sm);
  }

  .vote-btn:active {
    transform: translateY(1px);
    box-shadow: none;
  }

  .vote-btn.is-chosen {
    background-color: var(--color-primary);
    border-color: var(--color-primary-border);
    box-shadow: var(--shadow-tactile-cta);
  }

  .details-link {
    border: none;
    background: transparent;
    padding: 0;
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-secondary);
    width: fit-content;
  }

  .details-link:hover {
    color: var(--color-text);
    text-decoration: underline;
  }

  .empty-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
    margin-top: var(--space-2);
  }

  .empty-state {
    flex: 1;
    padding: var(--space-5);
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.45rem;
  }

  .empty-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .empty-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.5;
  }
</style>
