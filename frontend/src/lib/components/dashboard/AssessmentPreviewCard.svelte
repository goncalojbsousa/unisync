<script lang="ts">
  import type { WeekLoadLevel } from "$lib/dashboard/types";

  interface Props {
    day: string;
    month: string;
    title: string;
    meta: string;
    isOfficial?: boolean;
    selectedWeek: number;
    currentWeekCount: number;
    nextWeekCount: number;
    nextWeekLevel: WeekLoadLevel;
    nextWeekLabel: string;
  }

  let {
    day,
    month,
    title,
    meta,
    isOfficial = false,
    selectedWeek,
    currentWeekCount,
    nextWeekCount,
    nextWeekLevel,
    nextWeekLabel,
  }: Props = $props();
</script>

<div class="live-card">
  <div class="live-card-top">
    <div class="live-date-box">
      <span class="live-day">{day}</span>
      <span class="live-month">{month}</span>
    </div>

    <div class="live-info">
      <strong class="live-title">{title}</strong>
      <span class="live-meta">{meta}</span>
    </div>
  </div>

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
    <strong>Semana {selectedWeek} · {nextWeekLabel}</strong>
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

  .live-card-top {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .live-date-box {
    width: 3.1rem;
    padding: 0.45rem 0.35rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.1;
    flex-shrink: 0;
  }

  .live-day {
    font-size: var(--text-base);
    font-weight: 800;
  }

  .live-month {
    font-size: var(--text-2xs);
    font-weight: 700;
    color: var(--color-primary);
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
  }

  .live-info {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .live-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .live-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.35;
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
