<script lang="ts">
  import { getSemesterWeekStartDate } from "@unisync/shared/semester";
  import type { DashboardAssessment } from "$lib/dashboard/data";
  import { type SemesterWeekMeta, type TimelineTrack } from "$lib/dashboard/timeline";

  interface Props {
    track: TimelineTrack;
    weekMeta: SemesterWeekMeta;
    items: DashboardAssessment[];
    isSelected: boolean;
    isCritical: boolean;
    isDense: boolean;
    onSelectAssessment: (assessment: DashboardAssessment) => void;
    onQuickAdd: (context: { unitId: string; week: number; date: string }) => void;
  }

  let {
    track,
    weekMeta,
    items,
    isSelected,
    isCritical,
    isDense,
    onSelectAssessment,
    onQuickAdd,
  }: Props = $props();
</script>

<div
  class="track-cell"
  class:is-selected={isSelected}
  class:is-critical={isCritical}
  class:is-dense={isDense}
>
  {#each items as ev (ev.id)}
    <button
      type="button"
      class="ev-block"
      onclick={() => onSelectAssessment(ev)}
      title={`${ev.title} · ${ev.day} ${ev.month} · ${ev.weight}% · ${ev.statusLabel}`}
    >
      <span class="ev-title">{ev.title}</span>
      <span class="ev-meta-row">
        <span class="ev-date-weight">
          <strong>{ev.day} {ev.month.toLowerCase()}</strong> · {ev.weight}%
        </span>
        <span class="ev-dot-badge st-{ev.status}" title={ev.statusLabel}>
          <span class="dot" aria-hidden="true"></span>
        </span>
      </span>
    </button>
  {/each}

  <button
    type="button"
    class={items.length === 0 ? "cell-quick-add" : "cell-quick-add-inline"}
    aria-label={`Adicionar avaliação de ${track.acronym} na semana ${weekMeta.week}`}
    title={`Adicionar avaliação de ${track.acronym} (${weekMeta.range})`}
    onclick={() =>
      onQuickAdd({
        unitId: track.id,
        week: weekMeta.week,
        date: getSemesterWeekStartDate(weekMeta.week),
      })}
  >
    <span class="quick-add-pill">
      <span aria-hidden="true">+</span>
      <span>Adicionar</span>
    </span>
  </button>
</div>

<style>
  .track-cell {
    border-right: 1px solid var(--color-border-hairline);
    border-bottom: 1px solid var(--color-border-subtle);
    padding: 0.625rem 0.5625rem;
    min-height: 5.5rem;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.4375rem;
    position: relative;
    background-color: var(--color-surface);
    transition: background-color var(--transition-fast);
  }

  .track-cell.is-dense {
    min-height: 4rem;
    padding: 0.375rem 0.5rem;
    gap: 0.3125rem;
  }

  .track-cell.is-selected {
    background-color: var(--color-surface-card);
  }

  .track-cell.is-critical {
    background-color: var(--color-critical-col-bg);
    border-left: 1px solid var(--color-danger-border);
    border-right: 1px solid var(--color-danger-border);
  }

  .track-cell.is-critical .ev-block {
    background-color: var(--color-surface);
    border-color: var(--color-critical-card-border);
  }

  .track-cell:hover {
    background-color: var(--color-surface-card);
  }

  .cell-quick-add {
    width: 100%;
    height: 100%;
    min-height: 2.75rem;
    border: 1px dashed transparent;
    border-radius: var(--radius-md);
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .cell-quick-add:hover,
  .cell-quick-add:focus-visible {
    border-color: var(--color-border-strong);
    background-color: var(--color-bg-subtle);
    outline: none;
  }

  .quick-add-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    padding: 0.16rem 0.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    color: var(--color-text-muted);
    font-size: var(--text-2xs);
    font-weight: 600;
    opacity: 0;
    transform: scale(0.96);
    transition:
      opacity var(--transition-fast),
      transform var(--transition-fast),
      color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .track-cell:hover .quick-add-pill,
  .cell-quick-add:focus-visible .quick-add-pill,
  .cell-quick-add-inline:focus-visible .quick-add-pill {
    opacity: 0.92;
    transform: scale(1);
  }

  .cell-quick-add:hover .quick-add-pill,
  .cell-quick-add-inline:hover .quick-add-pill {
    opacity: 1;
    color: var(--color-text);
    border-color: var(--color-border-strong);
  }

  .cell-quick-add-inline {
    width: 100%;
    border: none;
    background: transparent;
    padding: 0.1rem 0 0;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .cell-quick-add-inline:focus-visible {
    outline: none;
  }

  .ev-block {
    width: 100%;
    text-align: left;
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    box-shadow: none;
    padding: 0.5rem 0.625rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    overflow: hidden;
    transition:
      transform var(--transition-fast),
      box-shadow var(--transition-fast),
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .track-cell.is-dense .ev-block {
    padding: 0.4375rem 0.5625rem;
    gap: 0.1875rem;
  }

  .ev-block:hover {
    background-color: var(--color-surface);
    transform: translateY(-1px);
    border-color: var(--color-border-strong);
    box-shadow: none;
  }

  .ev-block:active {
    transform: translateY(1px);
    box-shadow: none;
  }

  .ev-title {
    font-size: 0.74rem;
    font-weight: 600;
    line-height: 1.25;
    color: var(--color-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ev-meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.375rem;
  }

  .ev-date-weight {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .ev-date-weight strong {
    color: var(--color-text-secondary);
    font-weight: 500;
  }

  .ev-dot-badge {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  .ev-dot-badge .dot {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-dot-official);
  }

  .ev-dot-badge.st-confirmed .dot {
    background-color: var(--color-dot-confirmed);
  }

  .ev-dot-badge.st-pending .dot {
    background-color: var(--color-dot-pending);
  }

  .ev-dot-badge.st-contested .dot {
    background-color: var(--color-danger);
  }
</style>
