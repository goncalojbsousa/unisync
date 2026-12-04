<script lang="ts">
  import { getLoadLevel, getLoadLevelLabel } from "$lib/dashboard/data";

  interface Props {
    week: number;
    weekCount: number;
  }

  let { week, weekCount }: Props = $props();

  const loadLevel = $derived(getLoadLevel(weekCount));
  const loadLabel = $derived(getLoadLevelLabel(loadLevel));
</script>

<div class="week-load-card load-{loadLevel}">
  <div class="week-load-top">
    <span class="week-load-kicker">CARGA DA SEMANA {week}</span>
    <span class="week-load-badge">{weekCount} aval. · {loadLabel}</span>
  </div>

  <div class="load-segments" aria-hidden="true">
    {#each [1, 2, 3, 4] as step (step)}
      <span class="load-seg" class:is-filled={weekCount >= step}></span>
    {/each}
  </div>

  <p class="week-load-desc">
    {#if weekCount <= 1}
      Esta é a única avaliação registada na semana {week}.
    {:else}
      Existem {weekCount} avaliações registadas na semana {week}.
    {/if}
  </p>
</div>

<style>
  .week-load-card {
    margin-top: auto;
    padding: 0.85rem 1rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .week-load-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .week-load-kicker {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .week-load-badge {
    padding: 0.14rem 0.55rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .week-load-card.load-medium .week-load-badge {
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
  }

  .week-load-card.load-high .week-load-badge {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
  }

  .load-segments {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.3rem;
  }

  .load-seg {
    height: 0.3rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-border);
  }

  .week-load-card.load-low .load-seg.is-filled {
    background-color: var(--color-text);
  }

  .week-load-card.load-medium .load-seg.is-filled {
    background-color: var(--color-primary);
  }

  .week-load-card.load-high .load-seg.is-filled {
    background-color: var(--color-danger);
  }

  .week-load-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.4;
  }
</style>
