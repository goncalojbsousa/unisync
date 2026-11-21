<script lang="ts">
  import {
    formatShortProposalDate,
    getProposalStatusLabel,
    getProposalTotalVotes,
    getShortAssessmentTypeLabel,
    type ProposalItem,
  } from "$lib/proposals/data";

  interface Props {
    proposals: ProposalItem[];
    selectedId: string | null;
    onSelect: (id: string) => void;
  }

  let { proposals, selectedId, onSelect }: Props = $props();
</script>

{#if proposals.length === 0}
  <section class="empty-card">
    <strong class="empty-title">Ainda não existem propostas concluídas</strong>
    <p class="empty-desc">
      O histórico de propostas encerradas e decisões dos docentes vai aparecer aqui.
    </p>
  </section>
{:else}
  <section class="concluded-list" aria-label="Propostas concluídas">
    {#each proposals as item (item.id)}
      {@const totalVotes = getProposalTotalVotes(item)}
      {@const forPct = totalVotes > 0 ? Math.round((item.votesFor / totalVotes) * 100) : 0}
      {@const isSelected = selectedId === item.id}
      <button
        type="button"
        class="concluded-card"
        class:selected={isSelected}
        onclick={() => onSelect(item.id)}
      >
        <div class="top-row">
          <span class="status-pill status-{item.status}">
            {getProposalStatusLabel(item.status)}
          </span>
          <span class="meta-tag">
            {item.unitAcronym} · {item.classScope} ·
            {getShortAssessmentTypeLabel(item.assessmentType)}
          </span>
        </div>

        <strong class="card-title">{item.title}</strong>

        <div class="summary-row">
          <span>
            Sem. {item.currentWeek} ({formatShortProposalDate(item.currentDate)}) → Sem.
            {item.proposedWeek} ({formatShortProposalDate(item.proposedDate)})
          </span>
          <span class="votes-summary"> {totalVotes} votos · {forPct}% a favor </span>
        </div>

        {#if item.teacherDecisionNote}
          <p class="decision-note">{item.teacherDecisionNote}</p>
        {/if}
      </button>
    {/each}
  </section>
{/if}

<style>
  .empty-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    padding: var(--space-8) var(--space-6);
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .empty-title {
    font-size: var(--text-base);
    color: var(--color-text);
  }

  .empty-desc {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .concluded-list {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }

  .concluded-card {
    width: 100%;
    text-align: left;
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    padding: var(--space-5) var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    transition:
      transform var(--transition-fast),
      box-shadow var(--transition-fast),
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .concluded-card:hover {
    transform: translateY(-1px);
    border-color: var(--color-border-strong);
    box-shadow: var(--shadow-tactile-sm);
    background-color: var(--color-surface-card);
  }

  .concluded-card.selected {
    border-color: var(--color-border-focus);
  }

  .top-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .status-pill,
  .meta-tag {
    padding: 0.25rem 0.6rem;
    border-radius: var(--radius-sm);
    font-size: var(--text-xs);
    font-weight: 700;
  }

  .status-pill {
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
  }

  .status-pill.status-confirmed_by_teacher,
  .status-pill.status-approved {
    background-color: var(--color-load-low-bg);
    color: var(--color-load-low-text);
  }

  .status-pill.status-rejected,
  .status-pill.status-declined_by_teacher {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
  }

  .meta-tag {
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
  }

  .card-title {
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-text);
  }

  .summary-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .votes-summary {
    font-weight: 600;
    color: var(--color-text-secondary);
  }

  .decision-note {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-border);
  }
</style>
