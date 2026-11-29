<script lang="ts">
  import Button from "$lib/components/ui/Button.svelte";
  import type { AssessmentType } from "$lib/dashboard/data";
  import { formatLongDayMonth, formatShortDayMonth } from "$lib/teacher/calendar";
  import { type CandidateComparisonItem, getAssessmentWithArticle } from "$lib/teacher/load";

  interface Props {
    items: CandidateComparisonItem[];
    candidateDate: string;
    unitAcronym: string;
    assessmentType: AssessmentType;
    saving?: boolean;
    feedbackMessage?: string | null;
    errorMessage?: string | null;
    onSelectDate: (dateIso: string) => void;
    onConfirmOfficial: () => void;
  }

  let {
    items,
    candidateDate,
    unitAcronym,
    assessmentType,
    saving = false,
    feedbackMessage = null,
    errorMessage = null,
    onSelectDate,
    onConfirmOfficial,
  }: Props = $props();

  const withArticle = $derived(getAssessmentWithArticle(assessmentType));
  const ctaDateLabel = $derived(formatLongDayMonth(candidateDate));
</script>

<section class="card" aria-labelledby="compare-dates-heading">
  <h2 id="compare-dates-heading" class="card-title">Comparar datas candidatas</h2>

  <div class="comparison-list">
    {#each items as item (item.dateIso)}
      <button
        type="button"
        class="comparison-row"
        class:is-selected={item.isSelected}
        onclick={() => onSelectDate(item.dateIso)}
      >
        <div class="row-info">
          <strong class="row-title">
            {formatShortDayMonth(item.dateIso)} · Semana {item.week}
          </strong>
          <span class="row-meta">
            Sobrecarregados: {item.beforeOverloaded} / {item.totalStudents} agora →
            {item.afterOverloaded} / {item.totalStudents} com {withArticle}
          </span>
        </div>

        <span class="row-badge" class:is-selected={item.badge === "selected"}>
          {item.badgeLabel}
        </span>
      </button>
    {/each}
  </div>

  <p class="equivalence-note">
    Na data atual, "agora" exclui {withArticle} de {unitAcronym}, para uma comparação equivalente
    entre cenários.
  </p>

  <Button fullWidth loading={saving} onclick={onConfirmOfficial}>
    Definir {ctaDateLabel} como data oficial
  </Button>

  {#if feedbackMessage}
    <p class="status-feedback is-success" role="status">{feedbackMessage}</p>
  {:else if errorMessage}
    <p class="status-feedback is-error" role="alert">{errorMessage}</p>
  {/if}

  <p class="cta-helper">
    Ao comunicar a data, a avaliação passa a Oficial. Os estudantes recebem uma notificação.
  </p>
</section>

<style>
  .card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-4);
    box-shadow: var(--shadow-tactile-md);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--color-text);
  }

  .comparison-list {
    display: flex;
    flex-direction: column;
  }

  .comparison-row {
    width: 100%;
    padding: 0.6rem var(--space-2);
    border: none;
    border-bottom: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-sm);
    background: transparent;
    text-align: left;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-2);
    transition: background-color var(--transition-fast);
  }

  .comparison-row:last-child {
    border-bottom: none;
  }

  .comparison-row:hover {
    background-color: var(--color-surface-card);
  }

  .row-info {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .row-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .row-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.45;
  }

  .row-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.28rem 0.65rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-size: var(--text-eyebrow);
    font-weight: 700;
    flex-shrink: 0;
  }

  .row-badge.is-selected {
    background-color: var(--color-tint-blue-bg);
    color: var(--color-tint-blue-text);
  }

  .equivalence-note,
  .cta-helper {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.45;
    color: var(--color-text-muted);
  }

  .status-feedback {
    margin: 0;
    font-size: var(--text-xs);
    font-weight: 600;
    line-height: 1.4;
  }

  .status-feedback.is-success {
    color: var(--color-success);
  }

  .status-feedback.is-error {
    color: var(--color-danger);
  }

  @media (min-width: 640px) {
    .comparison-row {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
    }
  }
</style>
