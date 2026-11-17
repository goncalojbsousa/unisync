<script lang="ts">
import { onMount } from "svelte";
import { ASSESSMENT_TYPES, type DashboardAssessment, getLoadLevel } from "$lib/dashboard/data";
import {
  getEffectiveAssessmentWeek,
  isProposalTargetAssessment,
  SEMESTER_WEEK_RANGES,
  type TimelineTrack,
} from "$lib/dashboard/timeline";
import { formatShortProposalDate, type ProposalItem } from "$lib/proposals/data";

interface Props {
  tracks: TimelineTrack[];
  assessments: DashboardAssessment[];
  selectedWeek: number;
  activeProposal: ProposalItem | null;
  simulateProposal: boolean;
  onSelectWeek: (week: number) => void;
  onSelectAssessment: (assessment: DashboardAssessment) => void;
}

let {
  tracks,
  assessments,
  selectedWeek,
  activeProposal,
  simulateProposal,
  onSelectWeek,
  onSelectAssessment,
}: Props = $props();

let scope = $state<"mine" | "class">("mine");
let typeFilter = $state<string>("all");
let ucFilter = $state<"all" | "week" | "arrears">("all");
let viewportEl = $state<HTMLDivElement | null>(null);

const visibleTracks = $derived.by(() => {
  let list = scope === "class" ? tracks.filter((t) => !t.isRetake) : tracks;
  if (ucFilter === "arrears") {
    list = list.filter((t) => t.isRetake);
  } else if (ucFilter === "week") {
    const activeAcronyms = new Set(
      assessments
        .filter(
          (item) =>
            getEffectiveAssessmentWeek(item, activeProposal, simulateProposal) === selectedWeek
        )
        .map((item) => item.unitAcronym.toUpperCase())
    );
    list = list.filter((t) => activeAcronyms.has(t.acronym.toUpperCase()));
  }
  return list;
});

const visibleAcronymSet = $derived(
  new Set(visibleTracks.map((track) => track.acronym.toUpperCase()))
);

const filteredAssessments = $derived(
  assessments.filter((item) => {
    if (!visibleAcronymSet.has(item.unitAcronym.toUpperCase())) return false;
    if (typeFilter !== "all" && item.type !== typeFilter) return false;
    return true;
  })
);

const isDense = $derived(visibleTracks.length >= 6);

const weekCounts = $derived.by(() => {
  const counts = new Map<number, number>();
  for (const item of filteredAssessments) {
    const effectiveWeek = getEffectiveAssessmentWeek(item, activeProposal, simulateProposal);
    counts.set(effectiveWeek, (counts.get(effectiveWeek) ?? 0) + 1);
  }
  return counts;
});

const proposalSubject = $derived(
  activeProposal
    ? (filteredAssessments.find((item) => isProposalTargetAssessment(item, activeProposal)) ?? null)
    : null
);

function getCellItems(trackAcronym: string, weekNum: number): DashboardAssessment[] {
  const key = trackAcronym.toUpperCase();
  return filteredAssessments.filter(
    (item) => item.unitAcronym.toUpperCase() === key && item.week === weekNum
  );
}

function isBridgeCell(trackAcronym: string, weekNum: number): boolean {
  if (!simulateProposal || !activeProposal || !proposalSubject) return false;
  if (trackAcronym.toUpperCase() !== activeProposal.unitAcronym.toUpperCase()) return false;
  const minW = Math.min(activeProposal.currentWeek, activeProposal.proposedWeek);
  const maxW = Math.max(activeProposal.currentWeek, activeProposal.proposedWeek);
  return weekNum > minW && weekNum < maxW;
}

function isProposedArrivalCell(trackAcronym: string, weekNum: number): boolean {
  if (!simulateProposal || !activeProposal || !proposalSubject) return false;
  return (
    trackAcronym.toUpperCase() === activeProposal.unitAcronym.toUpperCase() &&
    weekNum === activeProposal.proposedWeek
  );
}

function scrollToWeek(weekNum: number) {
  if (!viewportEl) return;
  const colWidth = 138;
  const target = Math.max(0, (weekNum - 3) * colWidth);
  viewportEl.scrollTo({ left: target, behavior: "smooth" });
}

onMount(() => {
  scrollToWeek(selectedWeek);
});
</script>

<section id="carga" class="timeline-shell" class:is-dense={isDense} aria-label="Timeline multi-pista do semestre">
  <div class="timeline-toolbar">
    <div class="toolbar-left">
      <h2 class="toolbar-title">Timeline do semestre</h2>

      <div class="segmented" role="group" aria-label="Âmbito de carga">
        <button
          type="button"
          class="seg-btn"
          class:is-active={scope === "mine"}
          onclick={() => {
            scope = "mine";
          }}
        >
          A minha carga
        </button>
        <button
          type="button"
          class="seg-btn"
          class:is-active={scope === "class"}
          onclick={() => {
            scope = "class";
          }}
        >
          Turma
        </button>
      </div>
    </div>

    <div class="toolbar-controls">
      <label class="filter-chip" for="timeline-filter-type">
        <span class="filter-chip-label">Tipo</span>
        <select id="timeline-filter-type" class="clean-select" bind:value={typeFilter}>
          <option value="all">Todos</option>
          {#each ASSESSMENT_TYPES as type}
            <option value={type}>{type}</option>
          {/each}
        </select>
        <svg class="filter-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </label>

      <label class="filter-chip" for="timeline-filter-uc">
        <span class="filter-chip-label">UCs</span>
        <select id="timeline-filter-uc" class="clean-select" bind:value={ucFilter}>
          <option value="all">Todas</option>
          <option value="week">Com aval. na semana</option>
          <option value="arrears">Em atraso</option>
        </select>
        <svg class="filter-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </label>
    </div>
  </div>

  {#if visibleTracks.length === 0}
    <div class="empty-timeline">
      <p>Sem disciplinas visíveis para os filtros selecionados.</p>
    </div>
  {:else}
    <div class="timeline-viewport" bind:this={viewportEl}>
      <div class="timeline-grid">
        <!-- Canto superior esquerdo -->
        <div class="tl-corner">
          <span class="corner-main">Disciplinas ({visibleTracks.length})</span>
          <span class="corner-sub">15 set. – 28 dez.</span>
        </div>

        <!-- Cabeçalhos das 15 semanas -->
        {#each SEMESTER_WEEK_RANGES as w (w.week)}
          {@const count = weekCounts.get(w.week) ?? 0}
          {@const level = getLoadLevel(count)}
          {@const isSelected = w.week === selectedWeek}
          {@const isCritical = count >= 4}
          {@const isTarget = simulateProposal && activeProposal?.proposedWeek === w.week}
          <button
            type="button"
            class="week-header"
            class:is-selected={isSelected}
            class:is-critical={isCritical}
            class:is-target={isTarget}
            onclick={() => onSelectWeek(w.week)}
            title={`Selecionar Semana ${w.week}`}
          >
            <div class="week-top-line">
              <span class="week-num">S{String(w.week).padStart(2, "0")}</span>
              <span class="load-pill load-{level}">
                {count === 0 ? "–" : `${count} aval.`}
              </span>
            </div>
            <span class="week-dates">{w.range}</span>
          </button>
        {/each}

        <!-- Pistas das UCs -->
        {#each visibleTracks as track (track.acronym)}
          <div class="track-header" style={`--track-color: ${track.colorVar};`}>
            <div class="track-top">
              <span class="track-code">
                <span class="track-dot" aria-hidden="true"></span>
                <span>{track.acronym}</span>
              </span>
              {#if track.isRetake}
                <span class="track-tag">EM ATRASO</span>
              {/if}
            </div>
            <div class="track-name">{track.name}</div>
            <div class="track-meta">{track.classLabel}</div>
          </div>

          {#each SEMESTER_WEEK_RANGES as w (w.week)}
            {@const count = weekCounts.get(w.week) ?? 0}
            {@const isSelected = w.week === selectedWeek}
            {@const isCritical = count >= 4}
            {@const bridge = isBridgeCell(track.acronym, w.week)}
            {@const arrival = isProposedArrivalCell(track.acronym, w.week)}
            {@const items = getCellItems(track.acronym, w.week)}

            <div
              class="track-cell"
              class:is-selected={isSelected}
              class:is-critical={isCritical}
              class:is-proposal-bridge={bridge}
            >
              {#if bridge}
                <div class="bridge-line">
                  <span class="bridge-pill">Proposta →</span>
                </div>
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
                      class="ev-dot-badge st-{isGhost ? 'proposta' : ev.status}"
                      title={isGhost ? "Proposta: mover semana" : ev.statusLabel}
                    >
                      <span class="dot" aria-hidden="true"></span>
                    </span>
                  </span>
                </button>
              {/each}

              {#if arrival && proposalSubject && activeProposal}
                <button
                  type="button"
                  class="ev-block is-proposed"
                  onclick={() => onSelectAssessment(proposalSubject)}
                  title={`Proposta: ${formatShortProposalDate(activeProposal.proposedDate, activeProposal.proposedTime)}`}
                >
                  <span class="ev-title">{proposalSubject.title}</span>
                  <span class="ev-meta-row">
                    <span class="ev-date-weight">
                      <strong>{formatShortProposalDate(activeProposal.proposedDate)}</strong> · {proposalSubject.weight}%
                    </span>
                    <span class="ev-dot-badge st-proposta" title="Proposta">
                      <span class="dot" aria-hidden="true"></span>
                    </span>
                  </span>
                </button>
              {/if}
            </div>
          {/each}
        {/each}
      </div>
    </div>
  {/if}

  <div class="timeline-footer">
    <div class="legend-group">
      <span class="legend-item">
        <span class="legend-swatch swatch-official" aria-hidden="true"></span>
        <span>Oficial / Confirmada</span>
      </span>
      <span class="legend-item">
        <span class="legend-swatch swatch-pending" aria-hidden="true"></span>
        <span>Por confirmar</span>
      </span>
      <span class="legend-item">
        <span class="legend-swatch swatch-critical" aria-hidden="true"></span>
        <span>Contestada / Semana crítica</span>
      </span>
    </div>
    <span class="footer-hint">Clica numa semana ou num bloco para ver detalhes.</span>
  </div>
</section>

<style>
  .timeline-shell {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .timeline-toolbar {
    padding: 0.9rem 1.25rem;
    background-color: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .toolbar-left {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .toolbar-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 800;
    letter-spacing: -0.015em;
    color: var(--color-text);
  }

  .segmented {
    display: inline-flex;
    align-items: center;
    height: 1.75rem;
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 2px;
    gap: 2px;
  }

  .seg-btn {
    height: 100%;
    padding: 0 0.5625rem;
    font-size: 0.7rem;
    font-weight: 600;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: var(--color-text-secondary);
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .seg-btn.is-active {
    background-color: var(--color-text);
    color: var(--color-surface);
  }

  .toolbar-controls {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    flex-wrap: wrap;
  }

  .filter-chip {
    display: inline-flex;
    align-items: center;
    height: 1.75rem;
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 0 0.5rem 0 0.5625rem;
    gap: 0.3125rem;
    position: relative;
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .filter-chip:hover,
  .filter-chip:focus-within {
    background-color: var(--color-surface);
    border-color: var(--color-border-strong);
  }

  .filter-chip-label {
    font-size: 0.64rem;
    font-weight: 500;
    color: var(--color-text-muted);
    user-select: none;
    white-space: nowrap;
  }

  .clean-select {
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
    border: none;
    background: transparent;
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--color-text);
    padding: 0 0.875rem 0 0;
    cursor: pointer;
    outline: none;
    height: 100%;
  }

  .filter-chevron {
    position: absolute;
    right: 0.4375rem;
    width: 0.625rem;
    height: 0.625rem;
    color: var(--color-text-muted);
    pointer-events: none;
  }

  .empty-timeline {
    padding: var(--space-10) var(--space-6);
    text-align: center;
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }

  .empty-timeline p {
    margin: 0;
  }

  .timeline-viewport {
    overflow: auto;
    max-height: 28.75rem;
    position: relative;
    background-color: var(--color-surface);
    scrollbar-color: var(--color-border-strong) var(--color-page-bg);
    scrollbar-width: thin;
  }

  .timeline-grid {
    display: grid;
    grid-template-columns: 12.25rem repeat(15, 8.625rem);
    min-width: calc(12.25rem + 15 * 8.625rem);
    position: relative;
  }

  .tl-corner {
    position: sticky;
    top: 0;
    left: 0;
    z-index: 20;
    background-color: var(--color-surface);
    border-right: 1px solid var(--color-border);
    border-bottom: 1px solid var(--color-border-subtle);
    padding: 0.75rem 1rem;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.125rem;
  }

  .corner-main {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--color-text);
  }

  .corner-sub {
    font-family: var(--font-mono);
    font-size: 0.62rem;
    color: var(--color-text-muted);
  }

  .week-header {
    position: sticky;
    top: 0;
    z-index: 15;
    border: none;
    border-right: 1px solid var(--color-border-hairline);
    border-bottom: 1px solid var(--color-border-subtle);
    padding: 0.6875rem 0.6875rem 0.625rem;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.1875rem;
    background-color: var(--color-surface);
    text-align: left;
    transition: background-color var(--transition-fast);
  }

  .week-header:hover {
    background-color: var(--color-surface-card);
  }

  .week-header.is-selected {
    background-color: var(--color-surface-card);
    box-shadow: inset 0 -2px 0 var(--color-border-strong);
  }

  .week-header.is-critical {
    background-color: var(--color-danger-bg);
    border-left: 1px solid var(--color-danger-border);
    border-right: 1px solid var(--color-danger-border);
    box-shadow: inset 0 2px 0 var(--color-load-high-border);
  }

  .week-header.is-critical .week-num {
    color: var(--color-load-high-text);
  }

  .week-header.is-target {
    background-color: var(--color-surface-card);
    box-shadow: inset 0 2px 0 var(--color-success);
  }

  .week-top-line {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.375rem;
  }

  .week-num {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--color-text);
  }

  .week-dates {
    font-size: 0.65rem;
    color: var(--color-text-muted);
    font-weight: 400;
  }

  .load-pill {
    display: inline-flex;
    align-items: center;
    font-family: var(--font-mono);
    font-size: 0.62rem;
    font-weight: 600;
    padding: 1px 0;
    border-radius: var(--radius-pill);
  }

  .load-low {
    color: var(--color-text-muted);
  }

  .load-medium {
    color: var(--color-text-secondary);
  }

  .load-high {
    color: var(--color-load-high-text);
    background-color: var(--color-load-high-bg);
    padding: 1.5px 0.4375rem;
    font-weight: 700;
  }

  .track-header {
    position: sticky;
    left: 0;
    z-index: 10;
    background-color: var(--color-surface);
    border-right: 1px solid var(--color-border);
    border-bottom: 1px solid var(--color-border-subtle);
    padding: 0.9rem 0.875rem 0.9rem 1rem;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.1875rem;
  }

  .track-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.375rem;
  }

  .track-code {
    font-family: var(--font-mono);
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--color-text);
    display: inline-flex;
    align-items: center;
    gap: 0.4375rem;
  }

  .track-dot {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--track-color, var(--color-text));
    flex-shrink: 0;
  }

  .track-name {
    font-size: 0.72rem;
    font-weight: 500;
    color: var(--color-text-secondary);
    line-height: 1.3;
  }

  .track-meta {
    font-family: var(--font-mono);
    font-size: 0.62rem;
    color: var(--color-text-muted);
  }

  .track-tag {
    font-family: var(--font-mono);
    font-size: 0.56rem;
    font-weight: 600;
    padding: 1px 5px;
    border: 1px solid var(--color-border);
    border-radius: 4px;
    background-color: var(--color-page-bg);
    color: var(--color-text-secondary);
  }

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

  .track-cell.is-proposal-bridge {
    background-color: var(--color-primary-soft);
  }

  .timeline-shell.is-dense .track-header {
    padding: 0.5625rem 0.75rem 0.5625rem 1rem;
    gap: 1px;
  }

  .timeline-shell.is-dense .track-meta {
    display: none;
  }

  .timeline-shell.is-dense .track-cell {
    min-height: 4rem;
    padding: 0.375rem 0.5rem;
    gap: 0.3125rem;
  }

  .timeline-shell.is-dense .ev-block {
    padding: 0.4375rem 0.5625rem;
    gap: 0.1875rem;
  }

  .bridge-line {
    position: relative;
    width: 100%;
    height: 1.25rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .bridge-line::before {
    content: "";
    position: absolute;
    left: -0.5625rem;
    right: -0.5625rem;
    top: 50%;
    border-top: 1px dashed var(--color-border-strong);
  }

  .bridge-pill {
    position: relative;
    z-index: 2;
    background-color: var(--color-primary-soft);
    color: var(--color-warning);
    border: 1px solid var(--color-primary);
    font-family: var(--font-mono);
    font-size: 0.58rem;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: var(--radius-pill);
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
    font-size: 0.6rem;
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

  .timeline-footer {
    padding: 0.6875rem 1.25rem;
    background-color: var(--color-surface-card);
    border-top: 1px solid var(--color-border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    flex-wrap: wrap;
    font-size: 0.72rem;
    color: var(--color-text-muted);
  }

  .legend-group {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    flex-wrap: wrap;
  }

  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    font-family: var(--font-mono);
    font-size: 0.64rem;
    color: var(--color-text-muted);
  }

  .legend-swatch {
    width: 0.4375rem;
    height: 0.4375rem;
    border-radius: var(--radius-pill);
  }

  .swatch-official {
    background-color: var(--color-dot-official);
  }

  .swatch-pending {
    background-color: var(--color-dot-pending);
  }

  .swatch-critical {
    background-color: var(--color-danger);
  }

  .footer-hint {
    font-size: 0.72rem;
    color: var(--color-text-muted);
  }
</style>
