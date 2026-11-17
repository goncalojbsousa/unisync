<script lang="ts">
import type { PreviewWeek } from "$lib/auth/constants";
import LoadLegend from "$lib/components/ui/LoadLegend.svelte";
import { getLoadLevelLabel } from "$lib/dashboard/data";
import { simulateProposalWeeks } from "$lib/proposals/data";

interface Props {
  beforeWeeks: PreviewWeek[];
  fromWeek: number;
  toWeek: number;
}

let { beforeWeeks, fromWeek, toWeek }: Props = $props();

const afterWeeks = $derived(simulateProposalWeeks(beforeWeeks, fromWeek, toWeek));

const fromBefore = $derived(beforeWeeks.find((w) => w.week === fromWeek) ?? null);
const fromAfter = $derived(afterWeeks.find((w) => w.week === fromWeek) ?? null);
const toBefore = $derived(beforeWeeks.find((w) => w.week === toWeek) ?? null);
const toAfter = $derived(afterWeeks.find((w) => w.week === toWeek) ?? null);
</script>

<section class="simulator-card" aria-label="Simulador de carga semanal">
  <div class="header-block">
    <h2 class="card-title">Simulador · A minha carga</h2>
    <p class="card-subtitle">
      Prévia do efeito desta proposta. O calendário atual mantém-se inalterado.
    </p>
  </div>

  <div class="row-group">
    <span class="row-label">Antes · Calendário atual</span>
    <div class="weeks-grid">
      {#each beforeWeeks as item (item.week)}
        <div
          class="week-cell load-{item.level}"
          class:highlight={item.week === fromWeek}
        >
          <span class="week-label">Sem. {item.week}</span>
          <strong class="week-count">{item.count}</strong>
          <span class="week-unit">aval.</span>
        </div>
      {/each}
    </div>
  </div>

  <div class="row-group">
    <span class="row-label">Depois · Se a proposta for aprovada</span>
    <div class="weeks-grid">
      {#each afterWeeks as item (item.week)}
        <div
          class="week-cell load-{item.level}"
          class:highlight-changed={item.week === fromWeek || item.week === toWeek}
        >
          <span class="week-label">Sem. {item.week}</span>
          <strong class="week-count">{item.count}</strong>
          <span class="week-unit">aval.</span>
        </div>
      {/each}
    </div>
  </div>

  {#if fromBefore && fromAfter && toBefore && toAfter}
    <div class="impact-grid">
      <div class="impact-card load-{fromAfter.level}">
        <strong class="impact-title">
          Semana {fromWeek} · {fromBefore.count} → {fromAfter.count}
          {fromAfter.count === 1 ? "avaliação" : "avaliações"}
        </strong>
        <span class="impact-meta">
          {getLoadLevelLabel(fromBefore.level)} → {getLoadLevelLabel(fromAfter.level)}
        </span>
      </div>

      <div class="impact-card load-{toAfter.level}">
        <strong class="impact-title">
          Semana {toWeek} · {toBefore.count} → {toAfter.count}
          {toAfter.count === 1 ? "avaliação" : "avaliações"}
        </strong>
        <span class="impact-meta">
          {getLoadLevelLabel(toBefore.level)} → {getLoadLevelLabel(toAfter.level)}
        </span>
      </div>
    </div>
  {/if}

  <LoadLegend />
</section>

<style>
  .simulator-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .header-block {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-text);
  }

  .card-subtitle {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .row-group {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .row-label {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .weeks-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.5rem;
  }

  .week-cell {
    border-radius: var(--radius-md);
    padding: 0.6rem 0.35rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.15rem;
    border: 1px solid var(--color-border-subtle);
    box-shadow: var(--shadow-tactile-xs);
  }

  .week-label,
  .week-unit {
    font-size: 0.65rem;
    font-weight: 500;
    line-height: 1.1;
  }

  .week-count {
    font-size: 1.15rem;
    font-weight: 700;
    line-height: 1.15;
  }

  .load-low {
    background-color: var(--color-surface-card);
    color: var(--color-text-muted);
  }

  .load-medium {
    background-color: var(--color-bg-subtle);
    color: var(--color-text);
  }

  .load-high {
    background-color: var(--color-critical-col-bg);
    color: var(--color-load-high-text);
    border-color: var(--color-danger-border);
    box-shadow: var(--shadow-tactile-critical);
  }

  .week-cell.highlight {
    border-color: var(--color-load-high-border);
  }

  .week-cell.highlight-changed.load-medium {
    background-color: var(--color-primary-soft);
    border-color: var(--color-primary);
    color: var(--color-warning);
  }

  .week-cell.highlight-changed.load-low {
    background-color: var(--color-primary-soft);
    border-color: var(--color-primary);
    color: var(--color-text);
  }

  .week-cell.highlight-changed.load-high {
    border-color: var(--color-load-high-border);
  }

  .impact-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .impact-card {
    padding: 0.85rem 1rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border-subtle);
    box-shadow: var(--shadow-tactile-xs);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .impact-title {
    font-size: var(--text-sm);
    font-weight: 700;
  }

  .impact-meta {
    font-size: var(--text-xs);
    opacity: 0.9;
  }

  @media (min-width: 720px) {
    .impact-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (min-width: 1120px) {
    .weeks-grid {
      grid-template-columns: repeat(15, minmax(0, 1fr));
    }
  }
</style>
