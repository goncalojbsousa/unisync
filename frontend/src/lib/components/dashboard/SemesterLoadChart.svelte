<script lang="ts">
  import type { PreviewWeek } from "$lib/dashboard/types";

  interface Props {
    weeks: PreviewWeek[];
    currentWeek: number;
  }

  let { weeks, currentWeek }: Props = $props();

  const maxCount = $derived(Math.max(4, ...weeks.map((w) => w.count)));

  function toneFor(week: PreviewWeek): string {
    if (week.week === currentWeek) return "now";
    if (week.week < currentWeek) return "past";
    if (week.level === "high") return "heavy";
    if (week.level === "medium") return "mid";
    return "calm";
  }

  const summary = $derived(weeks.map((w) => `semana ${w.week}: ${w.count}`).join(", "));
</script>

<section class="blk" aria-label="Carga do semestre">
  <div class="blk-h">
    <h2>Carga do semestre</h2>
    <div class="legend">
      <span><i class="calm"></i>Calma</span>
      <span><i class="mid"></i>Moderada</span>
      <span><i class="heavy"></i>Sobrecarregada</span>
    </div>
  </div>

  <div
    class="bars num"
    style={`--weeks: ${weeks.length}`}
    role="img"
    aria-label={`Avaliações por semana: ${summary}`}
  >
    {#each weeks as week (week.week)}
      <div class="bar {toneFor(week)}">
        <b>{week.count}</b>
        <u style={`height: ${(week.count / maxCount) * 100}%;`}></u>
      </div>
    {/each}
  </div>
  <div class="wk num" style={`--weeks: ${weeks.length}`} aria-hidden="true">
    {#each weeks as week (week.week)}
      {@const tone = toneFor(week)}
      <span class={tone}>
        {#if tone === "now"}
          <i class="full">Hoje</i><i class="short">{week.week}</i>
        {:else}
          <i class="s">S</i>{week.week}
        {/if}
      </span>
    {/each}
  </div>
</section>

<style>
  .blk-h {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
  }

  h2 {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3) 1.125rem;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .legend span {
    display: inline-flex;
    align-items: center;
    gap: 0.4375rem;
  }

  .legend i {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 2px;
  }

  .legend .calm {
    background-color: var(--color-bar-future);
  }

  .legend .mid {
    background-color: var(--color-load-medium);
  }

  .legend .heavy {
    background-color: var(--color-load-high);
  }

  .bars,
  .wk {
    display: grid;
    grid-template-columns: repeat(var(--weeks), minmax(0, 1fr));
    gap: 4px;
  }

  .bars {
    height: 8.125rem;
    margin-top: 1.625rem;
    align-items: end;
    border-bottom: 1px solid var(--color-axis);
    background: repeating-linear-gradient(
      to top,
      transparent 0 37px,
      var(--color-border-subtle) 37px 38px
    );
  }

  .bar {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    height: 100%;
  }

  .bar b {
    margin-bottom: 7px;
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 500;
    color: var(--color-text-muted);
  }

  .bar u {
    display: block;
    width: 100%;
    max-width: 1.875rem;
    min-height: 2px;
    border-radius: 2px 2px 0 0;
    background-color: var(--color-bar-future);
    text-decoration: none;
    transition: height 300ms var(--ease-out);
  }

  .bar.past u {
    background-color: var(--color-bar-past);
  }

  .bar.now u {
    background-color: var(--color-text);
  }

  .bar.mid u {
    background-color: var(--color-load-medium);
  }

  .bar.heavy u {
    background-color: var(--color-load-high);
  }

  .bar.now b,
  .bar.mid b {
    color: var(--color-text);
    font-weight: 700;
  }

  .bar.heavy b {
    color: var(--color-load-high-text);
    font-weight: 700;
  }

  .wk {
    margin-top: 0.625rem;
    text-align: center;
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
  }

  .wk span {
    padding: 2px 0;
  }

  .wk .now {
    /* "Hoje" é mais largo do que a coluna, por isso ocupa parte do intervalo */
    margin-inline: -0.25rem;
    border-radius: 5px;
    background-color: var(--color-text);
    color: var(--color-on-dark);
    font-weight: 700;
  }

  .wk .heavy {
    color: var(--color-load-high-text);
    font-weight: 700;
  }

  .wk i {
    font-style: normal;
  }

  .wk .s,
  .wk .full {
    display: none;
  }

  @media (min-width: 960px) {
    .blk-h {
      flex-direction: row;
      align-items: baseline;
      justify-content: space-between;
      gap: var(--space-4);
    }

    .bars,
    .wk {
      gap: 0.875rem;
    }

    .bars {
      height: 9.375rem;
    }

    .bar b,
    .wk {
      font-size: var(--text-xs);
    }

    .wk .s,
    .wk .full {
      display: inline;
    }

    .wk .short {
      display: none;
    }
  }
</style>
