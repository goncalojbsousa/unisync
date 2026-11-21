<script lang="ts">
  import {
    formatLongProposalDate,
    getProposalTotalVotes,
    type ProposalItem,
  } from "$lib/proposals/data";

  interface Props {
    proposal: ProposalItem;
  }

  let { proposal }: Props = $props();

  const deadlineText = $derived(
    formatLongProposalDate(proposal.deadlineDate, proposal.deadlineTime)
  );
  const totalVotes = $derived(getProposalTotalVotes(proposal));
  const isOpen = $derived(proposal.status === "open");
</script>

<aside class="deadline-card" aria-label="Prazo e próximos passos">
  <h2 class="card-title">Prazo e próximos passos</h2>

  <span class="remaining-pill" class:closed={!isOpen}>{proposal.remainingLabel}</span>

  <div class="deadline-copy">
    <strong class="deadline-date">{deadlineText}</strong>
    <p class="next-step">{proposal.nextStepText}</p>
    {#if proposal.teacherDecisionNote}
      <p class="teacher-note">{proposal.teacherDecisionNote}</p>
    {/if}
  </div>

  <div class="status-footer">
    <strong class="footer-title">
      {isOpen ? "Resultado em atualização" : "Resultado final"}
    </strong>
    <span class="footer-meta">
      Última contagem: {proposal.lastUpdatedLabel} · {totalVotes}
      {totalVotes === 1 ? "voto" : "votos"}.
    </span>
  </div>
</aside>

<style>
  .deadline-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    height: 100%;
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-text);
  }

  .remaining-pill {
    width: fit-content;
    padding: 0.3rem 0.65rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    font-size: var(--text-xs);
    font-weight: 700;
  }

  .remaining-pill.closed {
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
  }

  .deadline-copy {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .deadline-date {
    font-size: var(--text-base);
    font-weight: 800;
    color: var(--color-text);
  }

  .next-step {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.5;
  }

  .teacher-note {
    margin: 0;
    padding: var(--space-3);
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    font-size: var(--text-xs);
    color: var(--color-text);
    line-height: 1.45;
  }

  .status-footer {
    margin-top: auto;
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .footer-title {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .footer-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }
</style>
