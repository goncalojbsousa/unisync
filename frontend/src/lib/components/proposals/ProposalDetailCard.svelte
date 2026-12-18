<script lang="ts">
  import ProposalAuthorAvatar from "$lib/components/proposals/ProposalAuthorAvatar.svelte";
  import {
    getProposalStatusLabel,
    getShortAssessmentTypeLabel,
    type ProposalItem,
  } from "$lib/proposals/data";
  import { formatShortDayMonth } from "$lib/utils/dates";

  interface Props {
    proposal: ProposalItem;
  }

  let { proposal }: Props = $props();

  const statusLabel = $derived(getProposalStatusLabel(proposal.status));
  const currentDateText = $derived(formatShortDayMonth(proposal.currentDate, proposal.currentTime));
  const proposedDateText = $derived(
    formatShortDayMonth(proposal.proposedDate, proposal.proposedTime)
  );
  const assessmentTag = $derived(
    `${proposal.unitAcronym} · ${proposal.classScope} · ${getShortAssessmentTypeLabel(proposal.assessmentType)}`
  );
</script>

<section class="proposal-card" aria-label="Detalhes da proposta">
  <div class="badges-row">
    <span class="status-pill status-{proposal.status}">{statusLabel}</span>
    <span class="author-pill"
      ><ProposalAuthorAvatar {proposal} /> {proposal.authorName} · {proposal.authorRole}</span
    >
  </div>

  <div class="copy-block">
    <h2 class="proposal-title">{proposal.title}</h2>
    <p class="proposal-quote">“{proposal.justification}”</p>
  </div>

  <div class="schedule-row">
    <div class="dates-compare">
      <div class="date-col">
        <span class="date-eyebrow">DATA ATUAL · SEMANA {proposal.currentWeek}</span>
        <strong class="date-value">{currentDateText}</strong>
      </div>

      <span class="date-arrow" aria-hidden="true">→</span>

      <div class="date-col">
        <span class="date-eyebrow">DATA PROPOSTA · SEMANA {proposal.proposedWeek}</span>
        <strong class="date-value">{proposedDateText}</strong>
      </div>
    </div>

    <span class="meta-tag">{assessmentTag}</span>
  </div>

  <p class="disclaimer">
    A votação expressa a preferência da turma. A alteração fica dependente de confirmação pelo
    docente.
  </p>
</section>

<style>
  .proposal-card {
    background-color: var(--color-surface);
    border: 0;
    border-top: 1px solid var(--color-rule);
    border-radius: 0;
    padding: var(--space-5) 0 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .badges-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  .status-pill,
  .author-pill {
    padding: 0.25rem 0.6rem;
    border-radius: var(--radius-sm);
    font-size: var(--text-2xs);
    font-weight: 600;
    line-height: 1.2;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }

  .status-pill {
    background-color: var(--color-primary-soft);
    color: var(--color-warning);
  }

  .status-pill.status-confirmed_by_teacher,
  .status-pill.status-approved {
    background-color: var(--color-bg-subtle);
    color: var(--color-success);
  }

  .status-pill.status-rejected,
  .status-pill.status-declined_by_teacher {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
  }

  .author-pill {
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
  }

  .copy-block {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .proposal-title {
    margin: 0;
    font-size: var(--text-xl);
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.2;
    color: var(--color-text);
  }

  .proposal-quote {
    margin: 0;
    padding: 0.65rem 0.85rem;
    background-color: var(--color-surface-card);
    border-left: 2px solid var(--color-border-strong);
    border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
    font-size: var(--text-sm);
    color: var(--color-text-secondary);
    line-height: 1.5;
  }

  .schedule-row {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-3) var(--space-4);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
  }

  .dates-compare {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-3);
  }

  .date-col {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .date-eyebrow {
    font-size: var(--text-2xs);
    font-weight: 600;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .date-value {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .date-arrow {
    width: 1.6rem;
    height: 1.6rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    display: inline-grid;
    place-items: center;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .meta-tag {
    padding: 0.3rem 0.65rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border-subtle);
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 600;
    white-space: nowrap;
  }

  .disclaimer {
    margin: 0;
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border-subtle);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  @media (min-width: 720px) {
    .schedule-row {
      flex-direction: row;
      align-items: center;
    }

    .dates-compare {
      flex-direction: row;
      align-items: center;
      gap: var(--space-6);
    }
  }
</style>
