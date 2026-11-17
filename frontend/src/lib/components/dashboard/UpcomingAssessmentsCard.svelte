<script lang="ts">
import type { DashboardAssessment } from "$lib/dashboard/data";
import {
  getEffectiveAssessmentWeek,
  getSemesterWeekMeta,
  isProposalTargetAssessment,
  type TimelineTrack,
} from "$lib/dashboard/timeline";
import type { ProposalItem } from "$lib/proposals/data";

interface Props {
  assessments: DashboardAssessment[];
  tracks: TimelineTrack[];
  selectedWeek: number;
  activeProposal: ProposalItem | null;
  simulateProposal: boolean;
  onSelectWeek: (week: number) => void;
  onSelectAssessment: (assessment: DashboardAssessment) => void;
}

let {
  assessments,
  tracks,
  selectedWeek,
  activeProposal,
  simulateProposal,
  onSelectWeek,
  onSelectAssessment,
}: Props = $props();

const trackColors = $derived(
  new Map(tracks.map((track) => [track.acronym.toUpperCase(), track.colorVar]))
);

const weekMeta = $derived(getSemesterWeekMeta(selectedWeek));

const weekAssessments = $derived(
  assessments.filter(
    (item) => getEffectiveAssessmentWeek(item, activeProposal, simulateProposal) === selectedWeek
  )
);

function getTrackColor(acronym: string): string {
  return trackColors.get(acronym.toUpperCase()) ?? "var(--color-text-muted)";
}
</script>

<section class="card" aria-label={`Avaliações da semana ${selectedWeek}`}>
  <header class="card-header">
    <div>
      <h2 class="card-title">Semana {selectedWeek} · {weekMeta.label}</h2>
      <p class="card-sub">
        {#if weekAssessments.length === 1}
          1 avaliação agendada nesta semana
        {:else}
          {weekAssessments.length} avaliações agendadas nesta semana
        {/if}
        {#if simulateProposal}
          · modo simulação
        {/if}
      </p>
    </div>

    <div class="week-nav">
      <button
        type="button"
        class="nav-step-btn"
        disabled={selectedWeek <= 1}
        onclick={() => onSelectWeek(Math.max(1, selectedWeek - 1))}
      >
        ← Ant.
      </button>
      <button
        type="button"
        class="nav-step-btn"
        disabled={selectedWeek >= 15}
        onclick={() => onSelectWeek(Math.min(15, selectedWeek + 1))}
      >
        Seg. →
      </button>
    </div>
  </header>

  {#if weekAssessments.length === 0}
    <div class="empty-week">
      {#if assessments.length === 0}
        Ainda não existem avaliações registadas. Usa “+ Adicionar avaliação” para começar.
      {:else}
        Semana {selectedWeek} livre — sem avaliações agendadas.
      {/if}
    </div>
  {:else}
    <div class="week-list">
      {#each weekAssessments as item (item.id)}
        {@const isSimulated = simulateProposal && isProposalTargetAssessment(item, activeProposal)}
        <button
          type="button"
          class="week-item"
          onclick={() => onSelectAssessment(item)}
        >
          <span class="date-box">
            <span class="d-day">{item.day}</span>
            <span class="d-mon">{item.month}</span>
          </span>

          <span class="item-info">
            <span class="item-title">
              <span
                class="uc-dot"
                style={`background-color: ${getTrackColor(item.unitAcronym)};`}
                aria-hidden="true"
              ></span>
              <span>{item.unitAcronym} · {item.title}</span>
              {#if isSimulated}
                <span class="sim-pill">Simulada</span>
              {/if}
            </span>
            <span class="item-meta">{item.meta}</span>
          </span>

          <span class="status-pill status-{item.status}">{item.statusLabel}</span>
        </button>
      {/each}
    </div>
  {/if}
</section>

<style>
  .card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    padding: 1.375rem 1.5rem;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 800;
    letter-spacing: -0.015em;
    color: var(--color-text);
  }

  .card-sub {
    margin: 0.15rem 0 0;
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 500;
    color: var(--color-text-muted);
  }

  .week-nav {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
  }

  .nav-step-btn {
    padding: 0.35rem 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    box-shadow: var(--shadow-tactile-xs);
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--color-text);
    transition:
      transform var(--transition-fast),
      border-color var(--transition-fast);
  }

  .nav-step-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    border-color: var(--color-border-strong);
  }

  .nav-step-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .empty-week {
    flex: 1;
    display: grid;
    place-items: center;
    padding: var(--space-6) var(--space-4);
    border-radius: var(--radius-md);
    border: 1px dashed var(--color-border-strong);
    background-color: var(--color-surface-card);
    font-size: var(--text-xs);
    font-weight: 500;
    color: var(--color-text-secondary);
    text-align: center;
  }

  .week-list {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding-right: 0.375rem;
    scrollbar-width: thin;
    scrollbar-color: var(--color-border-strong) transparent;
  }

  .week-item {
    width: 100%;
    text-align: left;
    display: grid;
    grid-template-columns: 3.5rem minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.8125rem;
    padding: 0.625rem 0.8125rem;
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-tactile-xs);
    transition:
      transform var(--transition-fast),
      box-shadow var(--transition-fast),
      background-color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .week-item:hover {
    background-color: var(--color-surface);
    border-color: var(--color-border-strong);
    transform: translateY(-1px);
    box-shadow: var(--shadow-tactile-sm);
  }

  .date-box {
    background-color: var(--color-surface);
    color: var(--color-text);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.375rem 0.25rem;
    text-align: center;
    font-family: var(--font-mono);
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .d-day {
    font-size: 0.92rem;
    font-weight: 700;
    line-height: 1;
  }

  .d-mon {
    font-size: 0.58rem;
    font-weight: 600;
    color: var(--color-text-muted);
    margin-top: 0.15rem;
    text-transform: uppercase;
  }

  .item-info {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .item-title {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--color-text);
    display: flex;
    align-items: center;
    gap: 0.4375rem;
    flex-wrap: wrap;
  }

  .uc-dot {
    width: 0.4375rem;
    height: 0.4375rem;
    border-radius: var(--radius-pill);
    flex-shrink: 0;
  }

  .sim-pill {
    padding: 0.1rem 0.45rem;
    border-radius: var(--radius-xs, 4px);
    background-color: var(--color-primary-soft);
    color: var(--color-warning);
    font-family: var(--font-mono);
    font-size: 0.6rem;
    font-weight: 600;
    text-transform: uppercase;
  }

  .item-meta {
    font-size: 0.74rem;
    color: var(--color-text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .status-pill {
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-family: var(--font-mono);
    font-size: 0.62rem;
    font-weight: 600;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .status-contested {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
  }

  @media (min-width: 960px) {
    .card {
      height: 0;
      min-height: 100%;
    }
  }
</style>
