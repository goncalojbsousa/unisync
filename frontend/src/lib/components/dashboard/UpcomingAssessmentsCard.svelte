<script lang="ts">
  import SliderBar from "$lib/components/ui/SliderBar.svelte";
  import type { DashboardAssessment } from "$lib/dashboard/data";
  import { getSemesterWeekMeta, type TimelineTrack } from "$lib/dashboard/timeline";

  interface Props {
    assessments: DashboardAssessment[];
    tracks: TimelineTrack[];
    selectedWeek: number;
    onSelectWeek: (week: number) => void;
    onSelectAssessment: (assessment: DashboardAssessment) => void;
  }

  let { assessments, tracks, selectedWeek, onSelectWeek, onSelectAssessment }: Props = $props();

  const trackColors = $derived(
    new Map(tracks.map((track) => [track.acronym.toUpperCase(), track.colorVar]))
  );

  const weekMeta = $derived(getSemesterWeekMeta(selectedWeek));

  const weekAssessments = $derived(assessments.filter((item) => item.week === selectedWeek));

  const weekHasAssessments = $derived(new Set(assessments.map((item) => item.week - 1)));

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
      </p>
    </div>
  </header>

  {#if weekAssessments.length === 0}
    <div class="empty-week">
      <span class="empty-icon" class:is-free={assessments.length > 0} aria-hidden="true">
        {#if assessments.length === 0}
          <svg viewBox="0 0 24 24" fill="none">
            <rect
              x="3.5"
              y="5"
              width="17"
              height="15"
              rx="2.5"
              stroke="currentColor"
              stroke-width="1.6"
            />
            <path d="M3.5 9.5H20.5" stroke="currentColor" stroke-width="1.6" />
            <path
              d="M8 3V6.5M16 3V6.5M12 12.5V16.5M10 14.5H14"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
        {:else}
          <svg viewBox="0 0 24 24" fill="none">
            <rect
              x="3.5"
              y="5"
              width="17"
              height="15"
              rx="2.5"
              stroke="currentColor"
              stroke-width="1.6"
            />
            <path d="M3.5 9.5H20.5" stroke="currentColor" stroke-width="1.6" />
            <path
              d="M8 3V6.5M16 3V6.5"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
            <path
              d="M9.25 14.75L11.25 16.75L15 12.75"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        {/if}
      </span>

      {#if assessments.length === 0}
        <strong class="empty-title">Sem avaliações registadas</strong>
        <p class="empty-desc">
          Ainda não existem avaliações no semestre. Usa “+ Adicionar avaliação” para começar.
        </p>
      {:else}
        <strong class="empty-title">Semana {selectedWeek} livre</strong>
        <p class="empty-desc">
          Sem avaliações agendadas para {weekMeta.label}. Uma boa semana para adiantar trabalhos ou
          preparar as próximas entregas.
        </p>
      {/if}
    </div>
  {:else}
    <div class="week-list">
      {#each weekAssessments as item (item.id)}
        <button type="button" class="week-item" onclick={() => onSelectAssessment(item)}>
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
              <span>
                {item.title.startsWith(`${item.unitAcronym} ·`)
                  ? item.title
                  : `${item.unitAcronym} · ${item.title}`}
              </span>
            </span>
            <span class="item-meta">{item.meta}</span>
          </span>

          <span class="status-pill status-{item.status}">{item.statusLabel}</span>
        </button>
      {/each}
    </div>
  {/if}

  <SliderBar
    total={15}
    currentIndex={selectedWeek - 1}
    countLabel={`S${String(selectedWeek).padStart(2, "0")}/15`}
    ariaLabel="Navegar entre semanas do semestre"
    tablistLabel="Selecionar semana"
    prevLabel="Semana anterior"
    nextLabel="Semana seguinte"
    itemLabelPrefix="Semana"
    prevDisabled={selectedWeek <= 1}
    nextDisabled={selectedWeek >= 15}
    highlightedIndices={weekHasAssessments}
    onPrev={() => onSelectWeek(Math.max(1, selectedWeek - 1))}
    onNext={() => onSelectWeek(Math.min(15, selectedWeek + 1))}
    onSelect={(idx) => onSelectWeek(idx + 1)}
  />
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

  .empty-week {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    padding: var(--space-8) var(--space-6);
    border-radius: var(--radius-md);
    border: 1px dashed var(--color-border-strong);
    background-color: var(--color-surface-card);
    text-align: center;
  }

  .empty-icon {
    width: 2.75rem;
    height: 2.75rem;
    border-radius: var(--radius-md);
    background-color: var(--color-tint-amber-bg);
    color: var(--color-tint-amber-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 0.25rem;
  }

  .empty-icon.is-free {
    background-color: var(--color-tint-green-bg);
    color: var(--color-tint-green-text);
  }

  .empty-icon svg {
    width: 1.35rem;
    height: 1.35rem;
  }

  .empty-title {
    font-size: var(--text-sm);
    font-weight: 800;
    color: var(--color-text);
  }

  .empty-desc {
    margin: 0;
    max-width: 21rem;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.5;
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
