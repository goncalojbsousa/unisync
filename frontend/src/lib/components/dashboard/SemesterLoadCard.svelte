<script lang="ts">
import type { PreviewWeek } from "$lib/auth/constants";

interface Props {
  personalWeeks: PreviewWeek[];
  classWeeks: PreviewWeek[];
  selectedWeek: number | null;
  onSelectWeek: (week: number | null) => void;
}

let { personalWeeks, classWeeks, selectedWeek, onSelectWeek }: Props = $props();

let mode = $state<"personal" | "class">("personal");

const weeks = $derived(mode === "personal" ? personalWeeks : classWeeks);

function toggleWeek(week: number) {
  onSelectWeek(selectedWeek === week ? null : week);
}
</script>

<section id="carga" class="card">
  <h2 class="card-title">A carga do teu semestre</h2>

  <div class="controls-row">
    <div class="segmented" role="tablist" aria-label="Modo de visualização da carga">
      <button
        type="button"
        role="tab"
        aria-selected={mode === "personal"}
        class="seg-btn"
        class:active={mode === "personal"}
        onclick={() => {
          mode = "personal";
        }}
      >
        A minha carga
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "class"}
        class="seg-btn"
        class:active={mode === "class"}
        onclick={() => {
          mode = "class";
        }}
      >
        Turma
      </button>
    </div>

    <span class="period-meta">15 set. – 28 dez. 2025 · Semanas 1–15</span>
  </div>

  <div class="weeks-grid">
    {#each weeks as item (item.week)}
      <button
        type="button"
        class="week-cell load-{item.level}"
        class:selected={selectedWeek === item.week}
        aria-pressed={selectedWeek === item.week}
        onclick={() => toggleWeek(item.week)}
      >
        <span class="week-label">Sem. {item.week}</span>
        <strong class="week-count">{item.count}</strong>
        <span class="week-unit">aval.</span>
      </button>
    {/each}
  </div>

  <div class="legend-row">
    <span class="legend-item">
      <span class="swatch swatch-low" aria-hidden="true"></span>
      Calma · 0–1
    </span>
    <span class="legend-item">
      <span class="swatch swatch-medium" aria-hidden="true"></span>
      Moderada · 2–3
    </span>
    <span class="legend-item">
      <span class="swatch swatch-high" aria-hidden="true"></span>
      Sobrecarregada · ≥4
    </span>
  </div>

  <p class="footnote">N.º de avaliações por semana, independentemente do peso ou da confirmação.</p>
</section>

<style>
  .card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-text);
  }

  .controls-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-4);
  }

  .segmented {
    display: inline-grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 0.25rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-muted);
    width: 100%;
    max-width: 16rem;
  }

  .seg-btn {
    border: none;
    background: transparent;
    padding: 0.45rem 0.75rem;
    border-radius: var(--radius-sm);
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-secondary);
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .seg-btn.active {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    font-weight: 700;
  }

  .period-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .weeks-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.5rem;
  }

  .week-cell {
    border-radius: var(--radius-md);
    padding: 0.65rem 0.35rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.15rem;
    border: 1.5px solid transparent;
    transition: transform var(--transition-fast);
  }

  .week-cell:hover {
    transform: translateY(-1px);
  }

  .week-cell.selected {
    outline: 2px solid var(--color-text);
    outline-offset: 1px;
  }

  .week-label,
  .week-unit {
    font-size: 0.6875rem;
    font-weight: 500;
    line-height: 1.1;
  }

  .week-count {
    font-size: 1.25rem;
    font-weight: 700;
    line-height: 1.15;
  }

  .load-low {
    background-color: var(--color-load-low-bg);
    color: var(--color-load-low-text);
  }

  .load-medium {
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
  }

  .load-high {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
    border-color: var(--color-load-high-border);
  }

  .legend-row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    font-size: 0.6875rem;
    color: var(--color-text-muted);
  }

  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  .swatch {
    width: 0.625rem;
    height: 0.625rem;
    border-radius: 0.15rem;
    border: 1.5px solid transparent;
  }

  .swatch-low {
    background-color: var(--color-load-low-bg);
    border-color: var(--color-load-low-text);
  }

  .swatch-medium {
    background-color: var(--color-load-medium-bg);
    border-color: var(--color-load-medium-text);
  }

  .swatch-high {
    background-color: var(--color-load-high-bg);
    border-color: var(--color-load-high-border);
  }

  .footnote {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  @media (min-width: 1120px) {
    .weeks-grid {
      grid-template-columns: repeat(15, minmax(0, 1fr));
    }
  }
</style>
