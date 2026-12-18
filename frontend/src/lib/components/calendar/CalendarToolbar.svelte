<script lang="ts">
  import { SEMESTER_MAX_DATE, SEMESTER_MIN_DATE, SEMESTER_WEEKS } from "@unisync/shared/semester";
  import { formatWeekRange, type WeekDay } from "$lib/calendar/week";
  import UcFilter from "$lib/components/calendar/UcFilter.svelte";
  import Pill from "$lib/components/ui/Pill.svelte";
  import SegmentedControl from "$lib/components/ui/SegmentedControl.svelte";
  import { getLoadLevelLabel, getLoadPillTone } from "$lib/dashboard/data";
  import type { TimelineTrack } from "$lib/dashboard/timeline";
  import type { WeekLoadLevel } from "$lib/dashboard/types";
  import { formatShortDayMonth } from "$lib/utils/dates";

  type View = "week" | "semester";
  type Scope = "mine" | "class";

  interface Props {
    tracks: TimelineTrack[];
    classLabel: string;
    scope: Scope;
    ucFilter: string;
    view: View;
    selectedWeek: number;
    weekDays: WeekDay[];
    weekLevel: WeekLoadLevel;
    showLoadPill: boolean;
    onGoToWeek: (week: number) => void;
    onGoToToday: () => void;
    onViewChange: () => void;
  }

  const VIEW_OPTIONS = [
    { value: "week", label: "Semana" },
    { value: "semester", label: "Semestre" },
  ] as const;

  let {
    tracks,
    classLabel,
    scope = $bindable(),
    ucFilter = $bindable(),
    view = $bindable(),
    selectedWeek,
    weekDays,
    weekLevel,
    showLoadPill,
    onGoToWeek,
    onGoToToday,
    onViewChange,
  }: Props = $props();
</script>

<div class="cal-top">
  <h1 class="page-title">Calendário</h1>
  <nav class="tabs" aria-label="Vistas">
    <button
      type="button"
      class:on={scope === "mine"}
      aria-pressed={scope === "mine"}
      onclick={() => {
        scope = "mine";
      }}
    >
      O meu calendário
    </button>
    <button
      type="button"
      class:on={scope === "class"}
      aria-pressed={scope === "class"}
      onclick={() => {
        scope = "class";
      }}
    >
      {classLabel}
    </button>
  </nav>
  <div class="filter-slot"><UcFilter {tracks} bind:value={ucFilter} /></div>
</div>

<div class="toolbar">
  <div class="tb-title">
    {#if view === "week"}
      <div class="week-nav">
        <button
          type="button"
          aria-label="Semana anterior"
          disabled={selectedWeek <= 1}
          onclick={() => onGoToWeek(selectedWeek - 1)}
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m10 4-4 4 4 4"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
        <button type="button" class="today" onclick={onGoToToday}>Hoje</button>
        <button
          type="button"
          aria-label="Semana seguinte"
          disabled={selectedWeek >= SEMESTER_WEEKS}
          onclick={() => onGoToWeek(selectedWeek + 1)}
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m6 4 4 4-4 4"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
      <h2 class="num">Semana {selectedWeek} <span>· {formatWeekRange(weekDays)}</span></h2>
      {#if showLoadPill}
        <Pill tone={getLoadPillTone(weekLevel)}>{getLoadLevelLabel(weekLevel)}</Pill>
      {/if}
    {:else}
      <h2>
        Semestre
        <span
          >· {SEMESTER_WEEKS} semanas, {formatShortDayMonth(SEMESTER_MIN_DATE)} a
          {formatShortDayMonth(SEMESTER_MAX_DATE)}</span
        >
      </h2>
    {/if}
  </div>
  <SegmentedControl
    options={VIEW_OPTIONS}
    bind:value={view}
    label="Período"
    onchange={onViewChange}
  />
</div>

<style>
  .cal-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3) var(--space-5);
    border-bottom: 1px solid var(--color-border);
  }

  .page-title {
    margin: 0;
    font-size: var(--text-page-title);
    line-height: 1.15;
    letter-spacing: var(--tracking-title);
    font-weight: 800;
  }

  .tabs {
    order: 3;
    width: 100%;
    display: flex;
    gap: 1.375rem;
    overflow-x: auto;
    white-space: nowrap;
    scrollbar-width: none;
  }

  .tabs button {
    display: block;
    padding: 0 2px 0.875rem;
    margin-bottom: -1px;
    border: 0;
    border-bottom: 2px solid transparent;
    background: none;
    font-size: 0.90625rem;
    font-weight: 600;
    color: var(--color-text-muted);
    transition: color var(--transition-fast);
  }

  .tabs .on {
    color: var(--color-text);
    border-bottom-color: var(--color-primary);
  }

  .filter-slot {
    margin-left: auto;
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin: 1.125rem 0 0.875rem;
  }

  .tb-title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3) 0.875rem;
    width: 100%;
  }

  .tb-title h2 {
    margin: 0;
    font-size: 1.0625rem;
    font-weight: 750;
    letter-spacing: -0.015em;
  }

  .tb-title h2 span {
    font-weight: 500;
    color: var(--color-text-muted);
  }

  .week-nav {
    display: inline-flex;
    align-items: center;
    height: var(--button-height);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  .week-nav button {
    height: 100%;
    padding: 0 0.625rem;
    border: 0;
    border-radius: var(--radius-md);
    background: none;
    color: var(--color-text-secondary);
    display: grid;
    place-items: center;
    transition:
      background-color var(--transition-fast),
      transform var(--transition-press);
  }

  .week-nav button:active:not(:disabled) {
    transform: var(--press-scale);
  }

  .week-nav button:disabled {
    color: var(--color-text-decor);
    cursor: not-allowed;
  }

  .week-nav svg {
    width: 1rem;
    height: 1rem;
  }

  .week-nav .today {
    padding: 0 var(--space-1);
    font-size: 0.84375rem;
    font-weight: 600;
    color: var(--color-text);
  }

  @media (hover: hover) and (pointer: fine) {
    .tabs button:not(.on):hover {
      color: var(--color-text-secondary);
    }

    .week-nav button:hover:not(:disabled) {
      background-color: var(--color-bg-subtle);
    }
  }

  @media (min-width: 960px) {
    .cal-top {
      flex-wrap: nowrap;
      align-items: flex-end;
      gap: 2.25rem;
    }

    .page-title {
      padding-bottom: var(--space-3);
    }

    .tabs {
      order: 0;
      width: auto;
      gap: 1.875rem;
      overflow: visible;
    }

    .filter-slot {
      margin: 0 0 0.625rem auto;
    }

    .tb-title {
      width: auto;
    }

    .tb-title h2 {
      font-size: 1.1875rem;
    }
  }
</style>
