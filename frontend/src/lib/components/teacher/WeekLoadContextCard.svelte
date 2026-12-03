<script lang="ts">
  import type { WeekLoadDistribution } from "$lib/teacher/load";

  interface Props {
    distributions: WeekLoadDistribution[];
    currentWeek: number;
    candidateWeek: number;
    todayWeek: number;
    classLabel: string;
  }

  let { distributions, currentWeek, candidateWeek, todayWeek, classLabel }: Props = $props();

  function weekTag(week: number): string | null {
    if (week === currentWeek) return "Atual";
    if (week === candidateWeek) return "Candidata";
    if (week === todayWeek) return "Hoje";
    return null;
  }

  const firstWeek = $derived(distributions[0]?.week ?? 1);
  const lastWeek = $derived(distributions[distributions.length - 1]?.week ?? 15);
</script>

<section class="blk" aria-label="Estudantes sobrecarregados por semana">
  <div class="blk-h">
    <div>
      <h2>Estudantes sobrecarregados por semana</h2>
      <p>Sem contar esta avaliação. Inclui as UCs em atraso de cada estudante.</p>
    </div>
    <div class="legend">
      <span><i class="c"></i>0–1</span>
      <span><i class="m"></i>2–3</span>
      <span><i class="o"></i>4 ou mais</span>
    </div>
  </div>

  <div
    class="dist num"
    style={`--cols: ${distributions.length};`}
    role="img"
    aria-label={`Distribuição da ${classLabel} pelas semanas ${firstWeek} a ${lastWeek}`}
  >
    {#each distributions as item (item.week)}
      <div
        class="col"
        class:cur={item.week === currentWeek}
        class:cand={item.week === candidateWeek && item.week !== currentWeek}
      >
        <b>{item.overloadedCount}</b>
        <div class="stack">
          <span class="o" style={`flex: ${item.overloadedCount};`}></span>
          <span class="m" style={`flex: ${item.moderateCount};`}></span>
          <span class="c" style={`flex: ${item.calmCount};`}></span>
        </div>
      </div>
    {/each}
  </div>
  <div class="dist-wk num" style={`--cols: ${distributions.length};`} aria-hidden="true">
    {#each distributions as item (item.week)}
      {@const tag = weekTag(item.week)}
      <span
        class:cur={item.week === currentWeek}
        class:cand={item.week === candidateWeek && item.week !== currentWeek}
        class:today={tag === "Hoje"}
      >
        S{item.week}
        {#if tag}
          <small>{tag}</small>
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

  .blk-h p {
    margin: var(--space-1) 0 0;
    font-size: 0.84375rem;
    color: var(--color-text-muted);
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3) 1.125rem;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    white-space: nowrap;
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

  .o {
    background-color: var(--color-load-high);
  }

  .m {
    background-color: var(--color-load-medium);
  }

  .c {
    background-color: var(--color-bar-future);
  }

  .dist,
  .dist-wk {
    display: grid;
    grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
    gap: 6px;
  }

  .dist {
    height: 10.5rem;
    margin-top: 1.375rem;
    align-items: end;
  }

  .col {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    height: 100%;
  }

  .col b {
    margin-bottom: 7px;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text-secondary);
  }

  .stack {
    width: 100%;
    max-width: 2.875rem;
    height: 8.25rem;
    display: flex;
    flex-direction: column;
    gap: 2px;
    border-radius: 3px;
    overflow: hidden;
  }

  .col.cur .stack {
    outline: 2px solid var(--color-text);
    outline-offset: 3px;
    overflow: visible;
  }

  .col.cand .stack {
    outline: 2px dashed var(--color-primary);
    outline-offset: 3px;
    overflow: visible;
  }

  .col.cur b {
    color: var(--color-load-high-text);
  }

  .col.cand b {
    color: var(--color-load-low-text);
  }

  .dist-wk {
    margin-top: var(--space-3);
    text-align: center;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .dist-wk small {
    display: block;
    margin-top: var(--space-1);
    font-size: var(--text-2xs);
    letter-spacing: 0.02em;
    text-transform: uppercase;
    font-weight: 700;
  }

  .dist-wk .cur,
  .dist-wk .cand {
    color: var(--color-text);
    font-weight: 700;
  }

  .dist-wk .cur small {
    color: var(--color-load-high-text);
  }

  .dist-wk .cand small {
    color: var(--color-primary-ink);
  }

  .dist-wk .today small {
    color: var(--color-text-muted);
  }

  @media (min-width: 960px) {
    .blk-h {
      flex-direction: row;
      align-items: baseline;
      justify-content: space-between;
      gap: var(--space-4);
    }

    .dist,
    .dist-wk {
      gap: 1.125rem;
    }

    .dist-wk small {
      font-family: var(--font-mono);
      letter-spacing: 0.08em;
    }
  }
</style>
