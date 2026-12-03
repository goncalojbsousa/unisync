<script lang="ts">
  import { formatWeekdayDate } from "$lib/calendar/week";
  import Button from "$lib/components/ui/Button.svelte";
  import type { AssessmentType } from "$lib/dashboard/data";
  import { formatLongDayMonth } from "$lib/teacher/calendar";
  import { type CandidateComparisonItem, getAssessmentWithArticle } from "$lib/teacher/load";

  interface Props {
    items: CandidateComparisonItem[];
    candidateDate: string;
    unitAcronym: string;
    assessmentType: AssessmentType;
    totalStudents: number;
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
    totalStudents,
    saving = false,
    feedbackMessage = null,
    errorMessage = null,
    onSelectDate,
    onConfirmOfficial,
  }: Props = $props();

  const withArticle = $derived(getAssessmentWithArticle(assessmentType));
  const ctaDateLabel = $derived(formatLongDayMonth(candidateDate));
  const pct = (value: number) => `${totalStudents > 0 ? (value / totalStudents) * 100 : 0}%`;

  function tagFor(item: CandidateComparisonItem): string {
    if (item.badge === "selected") return item.badgeLabel.includes("atual") ? "Atual" : "Candidata";
    return item.badgeLabel;
  }
</script>

<div class="compare">
  <div class="blk-h">
    <h2>Comparar datas</h2>
    <span class="lbl num">Sobrecarregados de {totalStudents}</span>
  </div>

  <div class="cmp">
    {#each items as item (item.dateIso)}
      <button
        type="button"
        class="opt"
        class:sel={item.isSelected}
        aria-pressed={item.isSelected}
        onclick={() => onSelectDate(item.dateIso)}
      >
        <div>
          <strong>{formatWeekdayDate(item.dateIso)}</strong>
          <small class="num">SEMANA {item.week}</small>
        </div>
        <div>
          <div class="meter">
            <span class="b" style={`width: ${pct(item.beforeOverloaded)};`}></span>
            <span
              class="a"
              style={`width: ${pct(item.afterOverloaded - item.beforeOverloaded)};`}
            ></span>
          </div>
          <div class="nums num">{item.beforeOverloaded} → <b>{item.afterOverloaded}</b></div>
        </div>
        <span class="tag">{tagFor(item)}</span>
      </button>
    {/each}
  </div>

  <p class="note">
    A parte tracejada são os estudantes que passam a ter 4 ou mais avaliações com {withArticle}
    de {unitAcronym}.
  </p>

  <div class="confirm">
    <Button size="lg" loading={saving} onclick={onConfirmOfficial}>
      Definir {ctaDateLabel} como oficial
    </Button>
    {#if errorMessage}
      <p class="msg error" role="alert">{errorMessage}</p>
    {:else if feedbackMessage}
      <p class="msg ok" role="status">{feedbackMessage}</p>
    {:else}
      <p>A avaliação passa a Oficial e a turma recebe uma notificação.</p>
    {/if}
  </div>
</div>

<style>
  .blk-h {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-4);
  }

  h2 {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  .lbl {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 500;
    letter-spacing: var(--tracking-label);
    text-transform: uppercase;
    color: var(--color-text-muted);
  }

  .cmp {
    margin-top: var(--space-4);
    border-top: 1px solid var(--color-border);
  }

  .opt {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: var(--space-2) 1.125rem;
    align-items: center;
    width: 100%;
    padding: 0.9375rem 0;
    border: 0;
    border-bottom: 1px solid var(--color-border-subtle);
    background: none;
    text-align: left;
    color: var(--color-text);
    transition: background-color var(--transition-fast);
  }

  .opt > div:nth-child(2) {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .opt strong {
    display: block;
    font-size: 0.9375rem;
    font-weight: 700;
  }

  .opt small {
    display: block;
    margin-top: var(--space-1);
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    letter-spacing: 0.04em;
    color: var(--color-text-muted);
  }

  .meter {
    display: flex;
    gap: 1px;
    height: 6px;
    border-radius: 2px;
    background-color: var(--color-border);
  }

  .meter span {
    display: block;
    height: 100%;
    transition: width 300ms var(--ease-out);
  }

  .meter .b {
    border-radius: 2px 0 0 2px;
    background-color: var(--color-load-high);
  }

  .meter .a {
    background: repeating-linear-gradient(
      135deg,
      var(--color-load-high) 0 2px,
      var(--color-load-high-bg) 2px 4px
    );
  }

  .nums {
    margin-top: 7px;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .nums b {
    color: var(--color-text);
  }

  .tag {
    justify-self: end;
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--color-text-muted);
  }

  .opt.sel {
    margin: 0 -0.75rem;
    width: calc(100% + 1.5rem);
    padding-left: 0.5625rem;
    padding-right: 0.75rem;
    border-left: 3px solid var(--color-primary);
    border-bottom-color: transparent;
    border-radius: 0 var(--radius-md) var(--radius-md) 0;
    background-color: var(--color-primary-soft);
  }

  .opt.sel .tag {
    color: var(--color-primary-ink);
  }

  .note {
    margin: 0.875rem 0 0;
    font-size: 0.8125rem;
    line-height: 1.5;
    color: var(--color-text-muted);
  }

  .confirm {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 0.625rem;
    margin-top: 1.125rem;
  }

  .confirm p {
    margin: 0;
    font-size: 0.8125rem;
    line-height: 1.45;
    color: var(--color-text-muted);
  }

  .confirm .msg.ok {
    color: var(--color-success);
    font-weight: 600;
  }

  .confirm .msg.error {
    color: var(--color-danger);
    font-weight: 600;
  }

  @media (hover: hover) and (pointer: fine) {
    .opt:not(.sel):hover {
      background-color: var(--color-bg-subtle);
    }
  }

  @media (min-width: 960px) {
    .opt {
      grid-template-columns: minmax(0, 1fr) 9.375rem 6.5rem;
    }

    .opt > div:nth-child(2) {
      grid-column: auto;
      grid-row: auto;
    }

    .opt.sel {
      margin: 0 -1rem;
      width: calc(100% + 2rem);
      padding-left: 0.8125rem;
      padding-right: var(--space-4);
    }
  }
</style>
