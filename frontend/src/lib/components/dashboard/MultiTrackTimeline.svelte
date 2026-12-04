<script lang="ts">
  import { onMount } from "svelte";
  import TimelineCell from "$lib/components/dashboard/TimelineCell.svelte";
  import TimelineToolbar from "$lib/components/dashboard/TimelineToolbar.svelte";
  import { type DashboardAssessment, getLoadLevel } from "$lib/dashboard/data";
  import {
    getEffectiveAssessmentWeek,
    isProposalTargetAssessment,
    SEMESTER_WEEK_RANGES,
    type TimelineTrack,
  } from "$lib/dashboard/timeline";
  import type { ProposalItem } from "$lib/proposals/data";

  interface Props {
    tracks: TimelineTrack[];
    assessments: DashboardAssessment[];
    selectedWeek: number;
    activeProposal: ProposalItem | null;
    simulateProposal: boolean;
    onSelectWeek: (week: number) => void;
    onSelectAssessment: (assessment: DashboardAssessment) => void;
    onQuickAdd?: (context: { unitId: string; week: number; date: string }) => void;
  }

  let {
    tracks,
    assessments,
    selectedWeek,
    activeProposal,
    simulateProposal,
    onSelectWeek,
    onSelectAssessment,
    onQuickAdd,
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
      ? (filteredAssessments.find((item) => isProposalTargetAssessment(item, activeProposal)) ??
          null)
      : null
  );

  function getCellItems(trackAcronym: string, weekNum: number): DashboardAssessment[] {
    const key = trackAcronym.toUpperCase();
    return filteredAssessments.filter(
      (item) => item.unitAcronym.toUpperCase() === key && item.week === weekNum
    );
  }

  function isProposalOriginCell(trackAcronym: string, weekNum: number): boolean {
    if (!simulateProposal || !activeProposal || !proposalSubject) return false;
    return (
      trackAcronym.toUpperCase() === activeProposal.unitAcronym.toUpperCase() &&
      weekNum === activeProposal.currentWeek &&
      activeProposal.currentWeek !== activeProposal.proposedWeek
    );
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

<section
  id="carga"
  class="timeline-shell"
  class:is-dense={isDense}
  aria-label="Timeline multi-pista do semestre"
>
  <TimelineToolbar bind:scope bind:typeFilter bind:ucFilter />

  {#if visibleTracks.length === 0}
    <div class="empty-timeline">
      <p>Sem disciplinas visíveis para os filtros selecionados.</p>
    </div>
  {:else}
    <div class="timeline-viewport" bind:this={viewportEl}>
      <div class="timeline-grid">
        <div class="tl-corner">
          <span class="corner-main">Disciplinas ({visibleTracks.length})</span>
          <span class="corner-sub">15 set. – 28 dez.</span>
        </div>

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
            {@const isOrigin = isProposalOriginCell(track.acronym, w.week)}
            <TimelineCell
              {track}
              weekMeta={w}
              items={getCellItems(track.acronym, w.week)}
              isSelected={w.week === selectedWeek}
              isCritical={count >= 4}
              {isDense}
              isProposalOrigin={isOrigin}
              weekDelta={isOrigin && activeProposal
                ? activeProposal.proposedWeek - activeProposal.currentWeek
                : 0}
              isProposedArrival={isProposedArrivalCell(track.acronym, w.week)}
              {activeProposal}
              {proposalSubject}
              {simulateProposal}
              {onSelectAssessment}
              {onQuickAdd}
            />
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
    <span class="footer-hint">
      Clica numa célula para adicionar avaliação ou num bloco para ver detalhes.
    </span>
  </div>
</section>

<style>
  .timeline-shell {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: none;
    overflow: hidden;
    display: flex;
    flex-direction: column;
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
    z-index: var(--z-nav);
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
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
  }

  .week-header {
    position: sticky;
    top: 0;
    z-index: calc(var(--z-sticky) + 5);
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
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
    font-weight: 400;
  }

  .load-pill {
    display: inline-flex;
    align-items: center;
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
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
    z-index: var(--z-sticky);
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
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
  }

  .track-tag {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 600;
    padding: 1px 5px;
    border: 1px solid var(--color-border);
    border-radius: 4px;
    background-color: var(--color-page-bg);
    color: var(--color-text-secondary);
  }

  .timeline-shell.is-dense .track-header {
    padding: 0.5625rem 0.75rem 0.5625rem 1rem;
    gap: 1px;
  }

  .timeline-shell.is-dense .track-meta {
    display: none;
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
    font-size: var(--text-2xs);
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
