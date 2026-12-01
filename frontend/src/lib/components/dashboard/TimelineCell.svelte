<script lang="ts">
  import type { DashboardAssessment } from "$lib/dashboard/data";
  import {
    getSemesterWeekStartDate,
    isProposalTargetAssessment,
    type SemesterWeekMeta,
    type TimelineTrack,
  } from "$lib/dashboard/timeline";
  import { formatShortProposalDate, type ProposalItem } from "$lib/proposals/data";

  interface Props {
    track: TimelineTrack;
    weekMeta: SemesterWeekMeta;
    items: DashboardAssessment[];
    isSelected: boolean;
    isCritical: boolean;
    isDense: boolean;
    isProposalOrigin: boolean;
    weekDelta: number;
    isProposedArrival: boolean;
    activeProposal: ProposalItem | null;
    proposalSubject: DashboardAssessment | null;
    simulateProposal: boolean;
    onSelectAssessment: (assessment: DashboardAssessment) => void;
    onQuickAdd?: (context: { unitId: string; week: number; date: string }) => void;
  }

  let {
    track,
    weekMeta,
    items,
    isSelected,
    isCritical,
    isDense,
    isProposalOrigin,
    weekDelta,
    isProposedArrival,
    activeProposal,
    proposalSubject,
    simulateProposal,
    onSelectAssessment,
    onQuickAdd,
  }: Props = $props();

  const isEmptyCell = $derived(items.length === 0 && !(isProposedArrival && proposalSubject));
</script>

<div
  class="track-cell"
  class:is-selected={isSelected}
  class:is-critical={isCritical}
  class:is-dense={isDense}
  class:is-proposal-origin={isProposalOrigin}
  class:has-quick-add={Boolean(onQuickAdd)}
>
  {#if isProposalOrigin && weekDelta !== 0}
    {@const span = Math.abs(weekDelta)}
    {@const isForward = weekDelta > 0}
    {@const vbW = span * 138}
    {@const vbH = 28}
    {@const startX = isForward ? 10 : vbW - 10}
    {@const endX = isForward ? vbW - 12 : 12}
    {@const ctrlX = vbW / 2}
    {@const markerId = `proposal-arrow-${track.acronym}-${weekMeta.week}`}
    <svg
      class="proposal-arc"
      class:is-reverse={!isForward}
      style={`width: calc(${span} * 100%);`}
      viewBox={`0 0 ${vbW} ${vbH}`}
      aria-hidden="true"
    >
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX="7"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path class="arc-head-fill" d="M 1 1.5 L 8.5 5 L 1 8.5 L 2.8 5 Z" />
        </marker>
      </defs>
      <circle class="arc-origin-dot" cx={startX} cy="23" r="3" />
      <path
        class="arc-path"
        d={`M ${startX} 23 Q ${ctrlX} 2 ${endX} 21`}
        fill="none"
        marker-end={`url(#${markerId})`}
      />
    </svg>
  {/if}

  {#each items as ev (ev.id)}
    {@const isGhost = simulateProposal && isProposalTargetAssessment(ev, activeProposal)}
    <button
      type="button"
      class="ev-block"
      class:is-ghost={isGhost}
      onclick={() => onSelectAssessment(ev)}
      title={`${ev.title} · ${ev.day} ${ev.month} · ${ev.weight}% · ${ev.statusLabel}`}
    >
      <span class="ev-title">{ev.title}</span>
      <span class="ev-meta-row">
        <span class="ev-date-weight">
          <strong>{ev.day} {ev.month.toLowerCase()}</strong> · {ev.weight}%
        </span>
        <span
          class="ev-dot-badge st-{isGhost ? "proposta" : ev.status}"
          title={isGhost ? "Proposta: mover semana" : ev.statusLabel}
        >
          <span class="dot" aria-hidden="true"></span>
        </span>
      </span>
    </button>
  {/each}

  {#if isProposedArrival && proposalSubject && activeProposal}
    <button
      type="button"
      class="ev-block is-proposed"
      onclick={() => onSelectAssessment(proposalSubject)}
      title={`Proposta: ${formatShortProposalDate(activeProposal.proposedDate, activeProposal.proposedTime)}`}
    >
      <span class="ev-title">{proposalSubject.title}</span>
      <span class="ev-meta-row">
        <span class="ev-date-weight">
          <strong>{formatShortProposalDate(activeProposal.proposedDate)}</strong> ·
          {proposalSubject.weight}%
        </span>
        <span class="ev-dot-badge st-proposta" title="Proposta">
          <span class="dot" aria-hidden="true"></span>
        </span>
      </span>
    </button>
  {/if}

  {#if onQuickAdd}
    <button
      type="button"
      class={isEmptyCell ? "cell-quick-add" : "cell-quick-add-inline"}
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
  {/if}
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
    box-shadow: var(--shadow-tactile-critical);
  }

  .track-cell.is-proposal-origin {
    overflow: visible;
    z-index: 4;
  }

  .track-cell.has-quick-add:hover {
    background-color: var(--color-surface-card);
  }

  .proposal-arc {
    position: absolute;
    top: -0.7rem;
    left: 50%;
    height: 1.75rem;
    pointer-events: none;
    overflow: visible;
    z-index: 6;
  }

  .proposal-arc.is-reverse {
    left: auto;
    right: 50%;
  }

  .arc-origin-dot {
    fill: var(--color-surface);
    stroke: var(--color-primary-active);
    stroke-width: 1.75;
  }

  .arc-path {
    stroke: var(--color-primary-active);
    stroke-width: 1.75;
    stroke-dasharray: 4.5 3.5;
    stroke-linecap: round;
  }

  .arc-head-fill {
    fill: var(--color-primary-active);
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
    box-shadow: var(--shadow-tactile-xs);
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
    box-shadow: var(--shadow-tactile-sm);
  }

  .ev-block:active {
    transform: translateY(1px);
    box-shadow: none;
  }

  .ev-block.is-ghost {
    background: transparent;
    border: 1px dashed var(--color-border-strong);
    box-shadow: none;
    opacity: 0.55;
  }

  .ev-block.is-proposed {
    background-color: var(--color-primary-soft);
    border: 1px solid var(--color-primary);
    box-shadow: var(--shadow-tactile-xs);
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

  .ev-dot-badge.st-proposta .dot {
    background-color: var(--color-primary);
  }
</style>
