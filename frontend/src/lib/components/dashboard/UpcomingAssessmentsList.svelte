<script lang="ts">
  import { buildWeekDays } from "$lib/calendar/week";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import {
    type DashboardAssessment,
    getAssessmentSourceLabel,
    getLoadLevel,
    getLoadLevelLabel,
    getWeekdayShort,
  } from "$lib/dashboard/data";
  import type { UcColors } from "$lib/dashboard/timeline";

  interface Props {
    assessments: DashboardAssessment[];
    currentWeek: number;
    colorsFor: (assessment: DashboardAssessment) => UcColors;
    /** Avaliação em votação (fica destacada a laranja). */
    highlightId?: string | null;
    onSelect: (assessment: DashboardAssessment) => void;
  }

  let { assessments, currentWeek, colorsFor, highlightId = null, onSelect }: Props = $props();

  const SHORT_MONTHS = [
    "jan",
    "fev",
    "mar",
    "abr",
    "mai",
    "jun",
    "jul",
    "ago",
    "set",
    "out",
    "nov",
    "dez",
  ];
  const COLLAPSED_WEEKS = 3;

  let showAll = $state(false);

  const groups = $derived.by(() => {
    const byWeek = new Map<number, DashboardAssessment[]>();
    for (const item of assessments) {
      if (item.week < currentWeek) continue;
      byWeek.set(item.week, [...(byWeek.get(item.week) ?? []), item]);
    }
    return Array.from(byWeek.entries())
      .sort(([a], [b]) => a - b)
      .map(([week, items]) => ({
        week,
        items: [...items].sort((a, b) => a.date.localeCompare(b.date)),
      }));
  });

  const visibleGroups = $derived(showAll ? groups : groups.slice(0, COLLAPSED_WEEKS));

  function rangeLabel(week: number): string {
    const days = buildWeekDays(week).slice(0, 5);
    const first = days[0];
    const last = days[days.length - 1];
    if (!first || !last) return "";
    if (first.month === last.month)
      return `${first.day} a ${last.day} ${SHORT_MONTHS[last.month - 1]}`;
    return `${first.day} ${SHORT_MONTHS[first.month - 1]} a ${last.day} ${SHORT_MONTHS[last.month - 1]}`;
  }

  function loadTone(count: number): "calm" | "mid" | "heavy" {
    const level = getLoadLevel(count);
    return level === "high" ? "heavy" : level === "medium" ? "mid" : "calm";
  }

  function statusFor(item: DashboardAssessment): { label: string; tone: string } {
    if (item.id === highlightId) return { label: "Em votação", tone: "mid" };
    if (item.status === "pending") return { label: "Por confirmar", tone: "blue" };
    if (item.status === "contested") return { label: "Contestada", tone: "heavy" };
    if (item.status === "confirmed") return { label: "Confirmada", tone: "" };
    return { label: "Oficial", tone: "" };
  }
</script>

<section class="list" aria-label="Próximas avaliações">
  <div class="blk-h">
    <h2>Próximas avaliações</h2>
    {#if groups.length > COLLAPSED_WEEKS}
      <button
        type="button"
        class="more"
        onclick={() => {
          showAll = !showAll;
        }}
      >
        {showAll ? "Mostrar menos" : "Ver semestre completo →"}
      </button>
    {/if}
  </div>

  {#each visibleGroups as group (group.week)}
    {@const tone = loadTone(group.items.length)}
    <div class="grp">
      <MonoLabel tone="ink">
        {group.week === currentWeek ? "Esta semana" : `Semana ${group.week}`}
        <span class="range">{rangeLabel(group.week)}</span>
      </MonoLabel>
      <span class="load {tone}">
        <i aria-hidden="true"></i>{getLoadLevelLabel(getLoadLevel(group.items.length))}{tone ===
        "heavy"
          ? ` · ${group.items.length}`
          : ""}
      </span>
    </div>

    {#each group.items as item (item.id)}
      {@const status = statusFor(item)}
      <button
        type="button"
        class="it"
        class:flag={item.id === highlightId}
        onclick={() => onSelect(item)}
      >
        <span class="d num"><b>{item.day}</b><span>{getWeekdayShort(item.date)}</span></span>
        <span class="body">
          <span class="title">{item.title}</span>
          <span class="meta">
            <i class="uc-dot" style={`background-color: ${colorsFor(item).color};`}></i>
            <code>{item.unitAcronym}</code>
            {[item.time, getAssessmentSourceLabel(item)].filter(Boolean).join(" · ")}
          </span>
        </span>
        <span class="w num">{item.weight}%</span>
        <span class="st {status.tone}">
          {#if status.tone}
            <i aria-hidden="true"></i>
          {/if}{status.label}
        </span>
      </button>
    {/each}
  {:else}
    <p class="empty">Não tens avaliações marcadas daqui para a frente.</p>
  {/each}
</section>

<style>
  .list {
    padding-top: 1.875rem;
    border-top: 1px solid var(--color-border);
  }

  .blk-h {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-4);
  }

  h2 {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  .more {
    border: 0;
    padding: 0;
    background: none;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text);
    text-decoration: underline;
    text-decoration-color: var(--color-text-decor);
    text-underline-offset: 4px;
  }

  .grp {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-3);
    margin-top: 1.375rem;
    padding-bottom: 0.625rem;
    border-bottom: 1px solid var(--color-border);
  }

  .range {
    margin-left: var(--space-3);
    color: var(--color-text-muted);
    font-weight: 500;
    font-family: var(--font-mono);
    letter-spacing: 0.04em;
    text-transform: none;
  }

  .load,
  .st {
    display: inline-flex;
    align-items: center;
    gap: 0.4375rem;
    white-space: nowrap;
  }

  .load {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 700;
  }

  .load i,
  .st i,
  .uc-dot {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: var(--radius-pill);
    background-color: currentColor;
    flex-shrink: 0;
  }

  .load.calm {
    color: var(--color-load-low-text);
  }

  .load.mid {
    color: var(--color-load-medium-text);
  }

  .load.heavy {
    color: var(--color-load-high-text);
  }

  .it {
    width: 100%;
    display: grid;
    grid-template-columns: 3.25rem minmax(0, 1fr) auto;
    gap: 6px var(--space-4);
    align-items: center;
    padding: var(--space-4) 0;
    border: 0;
    border-bottom: 1px solid var(--color-border-subtle);
    background: none;
    text-align: left;
    transition: background-color var(--transition-fast);
  }

  .it.flag {
    margin: 0 -0.75rem;
    width: calc(100% + 1.5rem);
    padding-left: 0.5625rem;
    padding-right: 0.75rem;
    border-left: 3px solid var(--color-primary);
    border-bottom-color: transparent;
    border-radius: 0 var(--radius-md) var(--radius-md) 0;
    background-color: var(--color-primary-soft);
  }

  .d {
    font-family: var(--font-mono);
  }

  .d b {
    font-size: 1.1875rem;
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .d span {
    display: block;
    margin-top: 2px;
    font-size: var(--text-2xs);
    font-family: var(--font-mono);
    letter-spacing: 0.08em;
    color: var(--color-text-muted);
  }

  .body {
    min-width: 0;
  }

  .title {
    display: block;
    font-size: 0.96875rem;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .meta {
    margin-top: 5px;
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: 0.84375rem;
    color: var(--color-text-muted);
  }

  code {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .w {
    grid-row: 1;
    grid-column: 3;
    text-align: right;
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    font-weight: 700;
  }

  .st {
    grid-column: 2 / -1;
    font-size: 0.84375rem;
    color: var(--color-text-muted);
  }

  .st.mid {
    color: var(--color-load-medium-text);
    font-weight: 600;
  }

  .st.mid i {
    color: var(--color-load-medium);
  }

  .st.blue {
    color: var(--color-info-text);
    font-weight: 600;
  }

  .st.blue i {
    color: var(--color-info-dot);
  }

  .st.heavy {
    color: var(--color-load-high-text);
    font-weight: 600;
  }

  .empty {
    margin: var(--space-5) 0 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  @media (hover: hover) and (pointer: fine) {
    .it:not(.flag):hover {
      background-color: var(--color-bg-subtle);
    }

    .it.flag:hover {
      background-color: var(--orange-soft-hover);
    }

    .more:hover {
      text-decoration-color: var(--color-text);
    }
  }

  @media (min-width: 960px) {
    .it {
      grid-template-columns: 4.75rem minmax(0, 1fr) 4rem 8.25rem;
    }

    .it.flag {
      margin: 0 -1rem;
      width: calc(100% + 2rem);
      padding-left: 0.8125rem;
      padding-right: var(--space-4);
    }

    .d span {
      display: inline;
      margin: 0 0 0 6px;
    }

    .w,
    .st {
      grid-row: auto;
      grid-column: auto;
    }

    .st {
      justify-content: flex-end;
      text-align: right;
    }
  }
</style>
