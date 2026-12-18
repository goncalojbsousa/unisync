<script lang="ts">
  import { getSemesterWeek, SEMESTER_MIN_DATE } from "@unisync/shared/semester";

  import {
    buildMonthGrid,
    type CalendarMonth,
    canStepMonth,
    formatMonthTitle,
    parseDateMonth,
    stepCalendarMonth,
  } from "$lib/teacher/calendar";
  import { WEEKDAYS_MON_INITIAL_PT } from "$lib/utils/dates";

  type WeekTone = "calm" | "mid" | "heavy" | "none";

  interface Props {
    currentDate: string;
    candidateDate: string;
    candidateTime: string;
    /** Tom do ponto de cada semana (carga da turma). */
    weekTone: (week: number) => WeekTone;
    onSelectDate: (dateIso: string) => void;
    onChangeTime: (time: string) => void;
  }

  let { currentDate, candidateDate, candidateTime, weekTone, onSelectDate, onChangeTime }: Props =
    $props();

  let visibleMonth = $state<CalendarMonth>(parseDateMonth(SEMESTER_MIN_DATE));

  $effect(() => {
    visibleMonth = parseDateMonth(candidateDate);
  });

  const monthTitle = $derived(formatMonthTitle(visibleMonth));
  const canPrev = $derived(canStepMonth(visibleMonth, -1));
  const canNext = $derived(canStepMonth(visibleMonth, 1));

  // Divide a grelha do mês em linhas de 7 dias (segunda a domingo)
  const rows = $derived.by(() => {
    const cells = buildMonthGrid(visibleMonth);
    const result: (typeof cells)[] = [];
    for (let i = 0; i < cells.length; i += 7) {
      const row = cells.slice(i, i + 7);
      while (row.length < 7) row.push(null);
      result.push(row);
    }
    return result;
  });

  function rowWeek(row: ReturnType<typeof buildMonthGrid>): number | null {
    const first = row.find((cell) => cell?.inSemester);
    return first ? getSemesterWeek(first.dateIso) : null;
  }
</script>

<div class="candidate">
  <h2>Data candidata</h2>
  <div class="month">
    <div class="month-h">
      <strong>{monthTitle}</strong>
      <div>
        <button
          type="button"
          aria-label="Mês anterior"
          disabled={!canPrev}
          onclick={() => {
            visibleMonth = stepCalendarMonth(visibleMonth, -1);
          }}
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
        <button
          type="button"
          aria-label="Mês seguinte"
          disabled={!canNext}
          onclick={() => {
            visibleMonth = stepCalendarMonth(visibleMonth, 1);
          }}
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
    </div>

    <div class="grid num">
      <span class="wd"></span>
      {#each WEEKDAYS_MON_INITIAL_PT as weekday, index (index)}
        <span class="wd">{weekday}</span>
      {/each}

      {#each rows as row, rowIndex (rowIndex)}
        {@const week = rowWeek(row)}
        <span class="wn">
          {#if week}
            <i class="tone-{weekTone(week)}"></i>{week}
          {/if}
        </span>
        {#each row as cell, cellIndex (cellIndex)}
          {#if cell}
            <button
              type="button"
              class:we={cellIndex >= 5}
              class:cur={cell.dateIso === currentDate}
              class:cand={cell.dateIso === candidateDate}
              disabled={!cell.inSemester}
              aria-pressed={cell.dateIso === candidateDate}
              aria-label={cell.dateIso}
              onclick={() => onSelectDate(cell.dateIso)}
            >
              {cell.day}
            </button>
          {:else}
            <span></span>
          {/if}
        {/each}
      {/each}
    </div>

    <div class="keys">
      <span><i class="key-cur"></i>Data atual</span>
      <span><i class="key-cand"></i>Candidata</span>
    </div>
  </div>

  <div class="time">
    <label class="lbl" for="candidate-time">Hora</label>
    <input
      id="candidate-time"
      type="time"
      value={candidateTime}
      oninput={(event) => onChangeTime(event.currentTarget.value)}
    >
  </div>
</div>

<style>
  h2 {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  .month {
    margin-top: var(--space-4);
  }

  .month-h {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 0.625rem;
    border-bottom: 1px solid var(--color-border);
  }

  .month-h strong {
    font-size: var(--text-sm);
    font-weight: 750;
  }

  .month-h div {
    display: flex;
    gap: var(--space-1);
  }

  .month-h button {
    width: 1.75rem;
    height: 1.75rem;
    border: 1px solid var(--color-border);
    border-radius: 7px;
    background-color: var(--color-surface);
    display: grid;
    place-items: center;
    color: var(--color-text-secondary);
    transition: transform var(--transition-press);
  }

  .month-h button:active:not(:disabled) {
    transform: var(--press-scale);
  }

  .month-h button:disabled {
    color: var(--color-text-decor);
    cursor: not-allowed;
  }

  .month-h svg {
    width: 0.875rem;
    height: 0.875rem;
  }

  .grid {
    display: grid;
    grid-template-columns: 1.875rem repeat(7, minmax(0, 1fr));
    row-gap: 2px;
    margin-top: var(--space-2);
    font-family: var(--font-mono);
    font-size: 0.78125rem;
    text-align: center;
  }

  .wd {
    padding: var(--space-1) 0 6px;
    font-size: var(--text-2xs);
    font-family: var(--font-mono);
    letter-spacing: 0.06em;
    color: var(--color-text-muted);
  }

  .wn {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
  }

  .wn i {
    width: 5px;
    height: 5px;
    border-radius: var(--radius-pill);
    background-color: var(--color-bar-future);
  }

  .wn .tone-mid {
    background-color: var(--color-load-medium);
  }

  .wn .tone-heavy {
    background-color: var(--color-load-high);
  }

  .wn .tone-calm {
    background-color: var(--color-load-low);
  }

  .grid button {
    height: 2rem;
    border: 0;
    border-radius: 7px;
    background: none;
    font: inherit;
    color: var(--color-text);
    transition: background-color var(--transition-fast);
  }

  .grid button.we,
  .grid button:disabled {
    color: var(--color-text-decor);
  }

  .grid button:disabled {
    cursor: not-allowed;
  }

  .grid button.cur {
    box-shadow: inset 0 0 0 1.5px var(--color-text);
    font-weight: 700;
  }

  .grid button.cand {
    background-color: var(--color-primary);
    color: var(--color-primary-text);
    font-weight: 700;
  }

  .keys {
    display: flex;
    gap: var(--space-4);
    margin-top: var(--space-3);
    font-size: 0.78125rem;
    color: var(--color-text-muted);
  }

  .keys span {
    display: inline-flex;
    align-items: center;
    gap: 0.4375rem;
  }

  .keys i {
    width: 0.75rem;
    height: 0.75rem;
    border-radius: var(--radius-xs);
  }

  .key-cur {
    box-shadow: inset 0 0 0 1.5px var(--color-text);
  }

  .key-cand {
    background-color: var(--color-primary);
  }

  .time {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: var(--space-4);
    padding: var(--space-3) 0;
    border-top: 1px solid var(--color-border);
    border-bottom: 1px solid var(--color-border);
  }

  .lbl {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 500;
    letter-spacing: var(--tracking-label);
    text-transform: uppercase;
    color: var(--color-text-muted);
  }

  .time input {
    width: 6.5rem;
    height: 2.25rem;
    padding: 0 0.625rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    font-weight: 700;
    text-align: center;
  }

  @media (hover: hover) and (pointer: fine) {
    .grid button:not(.cand):not(:disabled):hover {
      background-color: var(--color-bg-subtle);
    }

    .month-h button:hover:not(:disabled) {
      background-color: var(--color-bg-subtle);
    }
  }
</style>
