<script lang="ts">
  import DatePreviewHeader from "$lib/components/dashboard/DatePreviewHeader.svelte";
  import { getLoadLevel, getLoadLevelLabel } from "$lib/dashboard/data";

  interface Props {
    day: string;
    month: string;
    title: string;
    meta: string;
    isOfficial: boolean;
    selectedWeek: number;
    /** Avaliações que a semana já tem, sem contar com esta. */
    currentWeekCount: number;
  }

  let { day, month, title, meta, isOfficial, selectedWeek, currentWeekCount }: Props = $props();

  const nextWeekCount = $derived(currentWeekCount + 1);
  const nextWeekLevel = $derived(getLoadLevel(nextWeekCount));
</script>

<div class="live-card">
  <DatePreviewHeader {day} {month} {title} {meta} />

  <div class="live-card-status">
    {#if isOfficial}
      <span class="official-pill">Oficial</span>
      <span class="status-text">Publicada como data oficial no calendário.</span>
    {:else}
      <span class="pending-pill">Por confirmar</span>
      <span class="status-text">Os colegas poderão confirmar a data.</span>
    {/if}
  </div>
</div>

<div class="impact-card load-{nextWeekLevel}">
  <div class="impact-head">
    <strong>Semana {selectedWeek} · {getLoadLevelLabel(nextWeekLevel)}</strong>
    <span class="impact-delta">{currentWeekCount} → {nextWeekCount}</span>
  </div>
  <p class="impact-desc">
    A tua carga pessoal passa para {nextWeekCount}
    {nextWeekCount === 1 ? "avaliação" : "avaliações"} nesta semana.
  </p>
</div>

<style>
  .live-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .live-card-status {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border);
    flex-wrap: wrap;
  }

  .pending-pill {
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .official-pill {
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-load-low-bg);
    color: var(--color-load-low-text);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .status-text {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .impact-card {
    padding: var(--space-4);
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .impact-card.load-low {
    background-color: var(--color-load-low-bg);
    color: var(--color-load-low-text);
  }

  .impact-card.load-medium {
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
  }

  .impact-card.load-high {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
    border-color: var(--color-load-high-border);
  }

  .impact-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    font-size: var(--text-sm);
  }

  .impact-delta {
    padding: 0.15rem 0.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-glass);
    font-size: var(--text-xs);
    font-weight: 800;
  }

  .impact-desc {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.4;
  }
</style>
