<script lang="ts">
  import type { PreviewWeek } from "$lib/auth/constants";
  import LoadLegend from "$lib/components/ui/LoadLegend.svelte";
  import { getLoadLevelLabel } from "$lib/dashboard/data";
  import { simulateProposalWeeks } from "$lib/proposals/data";

  interface Props {
    beforeWeeks: PreviewWeek[];
    fromWeek?: number | null;
    toWeek?: number | null;
  }

  let { beforeWeeks, fromWeek = null, toWeek = null }: Props = $props();

  const hasProposal = $derived(fromWeek !== null && toWeek !== null);
  const afterWeeks = $derived(
    hasProposal && fromWeek !== null && toWeek !== null
      ? simulateProposalWeeks(beforeWeeks, fromWeek, toWeek)
      : beforeWeeks
  );

  const fromBefore = $derived(
    fromWeek !== null ? (beforeWeeks.find((w) => w.week === fromWeek) ?? null) : null
  );
  const fromAfter = $derived(
    fromWeek !== null ? (afterWeeks.find((w) => w.week === fromWeek) ?? null) : null
  );
  const toBefore = $derived(
    toWeek !== null ? (beforeWeeks.find((w) => w.week === toWeek) ?? null) : null
  );
  const toAfter = $derived(
    toWeek !== null ? (afterWeeks.find((w) => w.week === toWeek) ?? null) : null
  );
</script>

<section class="simulator-card" aria-label="Simulador de carga semanal">
  <div class="header-block">
    <h2 class="card-title">Simulador · A minha carga</h2>
    <p class="card-subtitle">
      {#if hasProposal}
        Prévia do efeito desta proposta. O calendário atual mantém-se inalterado.
      {:else}
        Distribuição atual das tuas avaliações nas 15 semanas. Abre uma votação para simular o
        impacto de uma mudança de data.
      {/if}
    </p>
  </div>

  <div class="row-group">
    <span class="row-label">
      {hasProposal ? "Antes · Calendário atual" : "Calendário atual · 15 semanas"}
    </span>
    <div class="weeks-grid">
      {#each beforeWeeks as item (item.week)}
        <div
          class="week-cell load-{item.level}"
          class:is-empty={item.count === 0}
          class:highlight={hasProposal && item.week === fromWeek}
        >
          <span class="week-label">Sem. {item.week}</span>
          <strong class="week-count">{item.count}</strong>
          <span class="week-unit">aval.</span>
        </div>
      {/each}
    </div>
  </div>

  {#if hasProposal}
    <div class="row-group">
      <span class="row-label">Depois · Se a proposta for aprovada</span>
      <div class="weeks-grid">
        {#each afterWeeks as item (item.week)}
          <div
            class="week-cell load-{item.level}"
            class:is-empty={item.count === 0}
            class:highlight-changed={item.week === fromWeek || item.week === toWeek}
          >
            <span class="week-label">Sem. {item.week}</span>
            <strong class="week-count">{item.count}</strong>
            <span class="week-unit">aval.</span>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  {#if hasProposal && fromBefore && fromAfter && toBefore && toAfter}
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

  <LoadLegend footnote="" />
</section>

<style>
  .simulator-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    padding: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .header-block {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .card-title {
    margin: 0;
    font-size: 0.95rem;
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
    gap: 0.35rem;
  }

  .row-label {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .weeks-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.4rem;
  }

  .week-cell {
    border-radius: var(--radius-md);
    padding: 0.45rem 0.25rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.1rem;
    border: 1px solid var(--color-border-subtle);
    box-shadow: var(--shadow-tactile-xs);
  }

  .week-label,
  .week-unit {
    font-size: 0.6rem;
    font-weight: 500;
    line-height: 1.1;
  }

  .week-count {
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.15;
  }

  .load-low {
    background-color: var(--color-tint-green-bg);
    color: var(--color-tint-green-text);
    border-color: var(--color-border-subtle);
  }

  .load-low.is-empty {
    background-color: var(--color-surface-card);
    color: var(--color-text-muted);
    border-color: var(--color-border-subtle);
  }

  .load-medium {
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    border-color: var(--color-primary-border);
  }

  .load-high {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
    border-color: var(--color-load-high-border);
  }

  .week-cell.highlight {
    box-shadow: 0 0 0 1.5px var(--color-load-high-border);
  }

  .week-cell.highlight-changed {
    box-shadow: 0 0 0 1.5px var(--color-primary);
  }

  .impact-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .impact-card {
    padding: 0.45rem 0.75rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border-subtle);
    box-shadow: var(--shadow-tactile-xs);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .impact-title {
    font-size: 0.76rem;
    font-weight: 700;
  }

  .impact-meta {
    font-size: 0.7rem;
    font-weight: 600;
    opacity: 0.88;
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
