<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    getDayIndex,
    getHourLabels,
    getTimedPlacement,
    HOUR_HEIGHT,
    isAllDayAssessment,
    type WeekDay,
  } from "$lib/calendar/week";
  import CalendarEvent from "$lib/components/calendar/CalendarEvent.svelte";
  import type { DashboardAssessment } from "$lib/dashboard/data";
  import type { UcColors } from "$lib/dashboard/timeline";

  export interface PopoverAnchor {
    top: number;
    left: number;
  }

  export interface CalendarQuickAddSlot {
    date: string;
    time: string;
    allDay: boolean;
  }

  interface Props {
    days: WeekDay[];
    assessments: DashboardAssessment[];
    selectedId: string | null;
    colorsFor: (assessment: DashboardAssessment) => UcColors;
    voteNoteFor: (assessment: DashboardAssessment) => string | null;
    onselect: (assessment: DashboardAssessment, anchor: PopoverAnchor) => void;
    onQuickAdd?: (slot: CalendarQuickAddSlot) => void;
    popover?: Snippet;
  }

  let {
    days,
    assessments,
    selectedId,
    colorsFor,
    voteNoteFor,
    onselect,
    onQuickAdd,
    popover,
  }: Props = $props();

  const POPOVER_WIDTH = 340;
  const POPOVER_HEIGHT = 380;

  let calEl = $state<HTMLDivElement | null>(null);

  const hourLabels = getHourLabels();

  const allDayByDay = $derived(
    days.map((day) =>
      assessments.filter((item) => item.date === day.iso && isAllDayAssessment(item))
    )
  );
  const timedByDay = $derived(
    days.map((day) =>
      assessments.filter((item) => item.date === day.iso && !isAllDayAssessment(item))
    )
  );

  function detailFor(item: DashboardAssessment, allDay: boolean): string {
    if (allDay) return `${item.unitAcronym} · ${item.time ? `até ${item.time}` : "todo o dia"}`;
    return `${item.unitAcronym} · ${item.time}`;
  }

  function handleSelect(item: DashboardAssessment, element: HTMLElement) {
    if (!calEl) return;
    const cal = calEl.getBoundingClientRect();
    const ev = element.getBoundingClientRect();
    let left = ev.right - cal.left + 10;
    if (left + POPOVER_WIDTH > cal.width - 8) left = ev.left - cal.left - POPOVER_WIDTH - 10;
    left = Math.max(8, left);
    const top = Math.max(8, Math.min(ev.top - cal.top + 20, cal.height - POPOVER_HEIGHT));
    onselect(item, { top, left });
  }

  const hasAllDay = $derived(allDayByDay.some((list) => list.length > 0));
</script>

<div class="cal num" bind:this={calEl}>
  <div class="cal-head">
    <div></div>
    {#each days as day (day.iso)}
      <div class:we={day.isWeekend}>
        <small>{day.label}</small>
        <b>{day.day}</b>
      </div>
    {/each}
  </div>

  <div class="cal-all" class:empty={!hasAllDay}>
    <div class="cal-all-label">Entregas</div>
    {#each allDayByDay as list, index (days[index]?.iso ?? index)}
      {@const day = days[index]}
      <div class="cal-all-cell">
        {#each list as item (item.id)}
          <CalendarEvent
            assessment={item}
            colors={colorsFor(item)}
            variant="allday"
            detail={detailFor(item, true)}
            selected={item.id === selectedId}
            voteNote={voteNoteFor(item)}
            onselect={handleSelect}
          />
        {/each}
        {#if onQuickAdd && day}
          <button
            type="button"
            class="allday-add"
            aria-label={`Adicionar entrega em ${day.label}, dia ${day.day}`}
            onclick={() => onQuickAdd({ date: day.iso, time: "23:59", allDay: true })}
          >
            + Entrega
          </button>
        {/if}
      </div>
    {/each}
  </div>

  <div class="cal-body" style={`--hour: ${HOUR_HEIGHT}px;`}>
    <div class="hours" aria-hidden="true">
      {#each hourLabels as label, index (label)}
        <div>
          {#if index > 0}
            <span>{label}</span>
          {/if}
        </div>
      {/each}
    </div>
    {#each timedByDay as list, index (days[index]?.iso ?? index)}
      {@const day = days[index]}
      <div class="col" class:we={day?.isWeekend}>
        {#if onQuickAdd && day}
          {#each hourLabels as label (label)}
            <button
              type="button"
              class="hour-slot"
              aria-label={`Adicionar avaliação em ${day.label}, dia ${day.day}, às ${label}`}
              onclick={() => onQuickAdd({ date: day.iso, time: label, allDay: false })}
            >
              <span class="slot-hint">+ {label}</span>
            </button>
          {/each}
        {/if}
        {#each list as item (item.id)}
          {@const placement = getTimedPlacement(item)}
          {#if placement && getDayIndex(item.date, days) === index}
            <CalendarEvent
              assessment={item}
              colors={colorsFor(item)}
              variant="timed"
              detail={detailFor(item, false)}
              top={placement.top}
              height={placement.height}
              selected={item.id === selectedId}
              voteNote={voteNoteFor(item)}
              onselect={handleSelect}
            />
          {/if}
        {/each}
      </div>
    {/each}
  </div>

  {@render popover?.()}
</div>

<style>
  .cal {
    position: relative;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
  }

  .cal-head,
  .cal-all,
  .cal-body {
    display: grid;
    grid-template-columns: 4.25rem repeat(7, minmax(0, 1fr));
  }

  .cal-head > div {
    padding: 0.625rem var(--space-3) var(--space-2);
    border-left: 1px solid var(--color-border);
  }

  .cal-head > div:first-child {
    border-left: 0;
  }

  .cal-head small {
    display: block;
    font-size: 0.78125rem;
    font-weight: 600;
    color: var(--color-text-muted);
  }

  .cal-head b {
    display: block;
    margin-top: 2px;
    font-size: 1.25rem;
    font-weight: 750;
    letter-spacing: -0.02em;
  }

  .cal-head .we small,
  .cal-head .we b {
    color: var(--color-text-muted);
    font-weight: 500;
  }

  .cal-all {
    border-top: 1px solid var(--color-border);
    border-bottom: 1px solid var(--color-border);
    background-color: var(--color-bg-subtle);
  }

  .cal-all > div {
    min-height: 2.25rem;
    padding: var(--space-1) 0.375rem;
    border-left: 1px solid var(--color-border);
  }

  .cal-all-cell {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .cal-all > .cal-all-label {
    border-left: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 0.625rem;
    font-size: var(--text-2xs);
    font-weight: 600;
    color: var(--color-text-muted);
  }

  .cal-body {
    position: relative;
  }

  .hours > div {
    position: relative;
    height: var(--hour);
  }

  .hours span {
    position: absolute;
    top: -0.5rem;
    right: 0.625rem;
    padding: 0 2px;
    font-size: var(--text-2xs);
    font-weight: 600;
    color: var(--color-text-muted);
    background-color: var(--color-surface);
  }

  .col {
    position: relative;
    border-left: 1px solid var(--color-border);
    background-image: linear-gradient(var(--color-border-subtle) 1px, transparent 1px);
    background-size: 100% var(--hour);
  }

  .col.we {
    background-color: var(--color-tint-weekend);
  }

  .col :global(.ev-timed) {
    z-index: 2;
  }

  .allday-add {
    width: 100%;
    min-height: 1.5rem;
    padding: 0.15rem var(--space-2);
    border: 1px dashed transparent;
    border-radius: var(--radius-xs);
    background: transparent;
    color: var(--color-text-muted);
    font-size: var(--text-2xs);
    font-weight: 600;
    text-align: left;
    opacity: 0;
    transition:
      opacity var(--transition-fast),
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast);
  }

  .cal-all-cell:hover .allday-add,
  .allday-add:focus-visible {
    opacity: 1;
  }

  .allday-add:hover {
    background-color: var(--color-primary-wash);
    border-color: var(--color-primary-border);
    color: var(--color-primary-ink);
  }

  .hour-slot {
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    height: var(--hour);
    padding: 0.25rem 0.375rem;
    border: 0;
    background: transparent;
    text-align: left;
    transition: background-color var(--transition-fast);
  }

  .slot-hint {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 600;
    color: var(--color-primary-ink);
    opacity: 0;
    transition: opacity var(--transition-fast);
  }

  .hour-slot:hover,
  .hour-slot:focus-visible {
    background-color: var(--color-primary-wash);
  }

  .hour-slot:hover .slot-hint,
  .hour-slot:focus-visible .slot-hint {
    opacity: 1;
  }
</style>
