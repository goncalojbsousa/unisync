<script lang="ts">
  import {
    buildMonthGrid,
    CALENDAR_WEEKDAYS,
    type CalendarMonth,
    canStepMonth,
    formatMonthTitle,
    formatSelectedDateDisplay,
    getDayNumber,
    parseDateMonth,
    stepCalendarMonth,
  } from "$lib/teacher/calendar";

  interface Props {
    currentDate: string;
    candidateDate: string;
    candidateTime: string;
    onSelectDate: (dateIso: string) => void;
    onChangeTime: (time: string) => void;
  }

  let { currentDate, candidateDate, candidateTime, onSelectDate, onChangeTime }: Props = $props();

  let visibleMonth = $state<CalendarMonth>({ year: 2025, month: 11 });

  $effect(() => {
    visibleMonth = parseDateMonth(candidateDate);
  });

  const monthTitle = $derived(formatMonthTitle(visibleMonth));
  const canPrev = $derived(canStepMonth(visibleMonth, -1));
  const canNext = $derived(canStepMonth(visibleMonth, 1));
  const gridCells = $derived(buildMonthGrid(visibleMonth));
  const currentDay = $derived(getDayNumber(currentDate));
  const candidateDay = $derived(getDayNumber(candidateDate));
  const selectedDisplay = $derived(formatSelectedDateDisplay(candidateDate));
</script>

<section class="card" aria-labelledby="candidate-date-heading">
  <h2 id="candidate-date-heading" class="card-title">Data candidata</h2>

  <div class="calendar">
    <div class="calendar-header">
      <button
        type="button"
        class="month-nav"
        aria-label="Mês anterior"
        disabled={!canPrev}
        onclick={() => {
          visibleMonth = stepCalendarMonth(visibleMonth, -1);
        }}
      >
        ‹
      </button>
      <strong class="month-title">{monthTitle}</strong>
      <button
        type="button"
        class="month-nav"
        aria-label="Mês seguinte"
        disabled={!canNext}
        onclick={() => {
          visibleMonth = stepCalendarMonth(visibleMonth, 1);
        }}
      >
        ›
      </button>
    </div>

    <div class="weekday-row" aria-hidden="true">
      {#each CALENDAR_WEEKDAYS as dayLabel, index (index)}
        <span class="weekday-cell">{dayLabel}</span>
      {/each}
    </div>

    <div class="days-grid">
      {#each gridCells as cell, index (cell ? cell.dateIso : `empty-${index}`)}
        {#if cell}
          {@const isCandidate = cell.dateIso === candidateDate}
          {@const isCurrent = cell.dateIso === currentDate}
          <button
            type="button"
            class="day-cell"
            class:is-current={isCurrent && !isCandidate}
            class:is-candidate={isCandidate}
            disabled={!cell.inSemester}
            aria-pressed={isCandidate}
            aria-label={`Dia ${cell.day} de ${monthTitle}`}
            onclick={() => onSelectDate(cell.dateIso)}
          >
            {cell.day}
          </button>
        {:else}
          <span class="day-spacer" aria-hidden="true"></span>
        {/if}
      {/each}
    </div>

    <div class="calendar-legend">
      <span class="legend-current">{currentDay} · Data atual</span>
      <span class="legend-candidate">{candidateDay} · Candidata</span>
    </div>
  </div>

  <div class="field-group">
    <span class="field-label">Data selecionada</span>
    <div class="readonly-box" aria-live="polite">{selectedDisplay}</div>
  </div>

  <div class="field-group">
    <label class="field-label" for="teacher-candidate-time">Hora</label>
    <input
      id="teacher-candidate-time"
      type="time"
      class="time-input"
      value={candidateTime}
      oninput={(event) => onChangeTime((event.currentTarget as HTMLInputElement).value)}
    >
  </div>

  <p class="helper-note">Apenas uma simulação. A data ainda não foi comunicada à turma.</p>
</section>

<style>
  .card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-4);
    box-shadow: var(--shadow-tactile-md);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--color-text);
  }

  .calendar {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .calendar-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .month-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .month-nav {
    width: 1.75rem;
    height: 1.75rem;
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text-secondary);
    font-size: var(--text-base);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .month-nav:hover:not(:disabled) {
    background-color: var(--color-bg-subtle);
    color: var(--color-text);
  }

  .month-nav:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .weekday-row,
  .days-grid {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 0.25rem;
    text-align: center;
  }

  .weekday-cell {
    font-size: var(--text-eyebrow);
    font-weight: 600;
    color: var(--color-text-muted);
    padding: 0.25rem 0;
  }

  .day-cell {
    height: 1.85rem;
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    font-size: var(--text-xs);
    font-weight: 500;
    color: var(--color-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .day-cell:hover:not(:disabled):not(.is-candidate) {
    background-color: var(--color-bg-subtle);
    color: var(--color-text);
  }

  .day-cell:disabled {
    color: var(--color-border-strong);
    cursor: not-allowed;
  }

  .day-cell.is-current {
    background-color: var(--color-tint-rose-bg);
    color: var(--color-tint-rose-text);
    font-weight: 700;
  }

  .day-cell.is-candidate {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    font-weight: 700;
  }

  .day-spacer {
    height: 1.85rem;
  }

  .calendar-legend {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    flex-wrap: wrap;
    font-size: var(--text-eyebrow);
    padding-top: var(--space-1);
  }

  .legend-current {
    color: var(--color-tint-rose-text);
    font-weight: 600;
  }

  .legend-candidate {
    color: var(--color-text);
    font-weight: 700;
  }

  .field-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .field-label {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .readonly-box,
  .time-input {
    width: 100%;
    height: 2.5rem;
    padding: 0 0.8rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-sm);
    display: flex;
    align-items: center;
  }

  .time-input {
    outline: none;
    transition: border-color var(--transition-fast);
  }

  .time-input:focus {
    border-color: var(--color-border-focus);
  }

  .helper-note {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.45;
    color: var(--color-text-muted);
  }
</style>
