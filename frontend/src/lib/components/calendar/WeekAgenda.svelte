<script lang="ts">
  import { getTimedPlacement, isAllDayAssessment, type WeekDay } from "$lib/calendar/week";
  import CalendarEvent from "$lib/components/calendar/CalendarEvent.svelte";
  import type { DashboardAssessment } from "$lib/dashboard/data";
  import type { UcColors } from "$lib/dashboard/timeline";

  interface Props {
    days: WeekDay[];
    assessments: DashboardAssessment[];
    selectedId: string | null;
    colorsFor: (assessment: DashboardAssessment) => UcColors;
    voteNoteFor: (assessment: DashboardAssessment) => string | null;
    onselect: (assessment: DashboardAssessment) => void;
    onQuickAdd?: (dateIso: string) => void;
  }

  let { days, assessments, selectedId, colorsFor, voteNoteFor, onselect, onQuickAdd }: Props =
    $props();

  // Fins de semana só aparecem se tiverem avaliações
  const visibleDays = $derived(
    days
      .map((day) => ({ day, items: assessments.filter((item) => item.date === day.iso) }))
      .filter(({ day, items }) => !day.isWeekend || items.length > 0)
  );

  function detailFor(item: DashboardAssessment): string {
    if (isAllDayAssessment(item)) {
      return `${item.unitAcronym} · ${item.time ? `até ${item.time}` : "todo o dia"}`;
    }
    const placement = getTimedPlacement(item);
    const span = placement ? `${item.time} às ${placement.endLabel}` : item.time;
    const pending = item.status === "pending" ? ", por confirmar" : "";
    return `${item.unitAcronym} · ${span}${pending}`;
  }
</script>

<div class="agenda num">
  {#each visibleDays as { day, items } (day.iso)}
    <div class="ag-day" class:free={items.length === 0}>
      <div class="ag-date">
        <b>{day.day}</b>
        <span>{day.short}</span>
      </div>
      <div class="ag-list">
        {#each items as item (item.id)}
          <CalendarEvent
            assessment={item}
            colors={colorsFor(item)}
            variant="agenda"
            detail={detailFor(item)}
            selected={item.id === selectedId}
            voteNote={voteNoteFor(item)}
            onselect={(assessment) => onselect(assessment)}
          />
        {:else}
          <p>Sem avaliações</p>
        {/each}
        {#if onQuickAdd}
          <button
            type="button"
            class="ag-add"
            aria-label={`Adicionar avaliação em ${day.label}, dia ${day.day}`}
            onclick={() => onQuickAdd(day.iso)}
          >
            + Adicionar neste dia
          </button>
        {/if}
      </div>
    </div>
  {/each}
</div>

<style>
  .agenda {
    border-top: 1px solid var(--color-rule);
  }

  .ag-day {
    display: grid;
    grid-template-columns: 3rem minmax(0, 1fr);
    gap: 0.875rem;
    padding: 0.875rem 0;
    border-bottom: 1px solid var(--color-border-subtle);
  }

  .ag-date b {
    display: block;
    font-size: 1.375rem;
    line-height: 1;
    font-weight: 800;
    letter-spacing: -0.02em;
  }

  .ag-date span {
    display: block;
    margin-top: var(--space-1);
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-muted);
  }

  .ag-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .ag-list p {
    margin: 4px 0 0;
    font-size: 0.84375rem;
    color: var(--color-text-muted);
  }

  .ag-add {
    align-self: flex-start;
    margin-top: var(--space-1);
    padding: 0;
    border: 0;
    background: none;
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-primary-ink);
  }
</style>
