<script lang="ts">
  import { SEMESTER_LABEL } from "@unisync/shared/semester";
  import type { CourseUnitOption } from "$lib/onboarding/catalog";

  interface Props {
    curricularYear: string;
    recommendedUnits: CourseUnitOption[];
    onQuickAddUnit: (unit: CourseUnitOption) => void;
    onQuickAddAll: () => void;
  }

  let { curricularYear, recommendedUnits, onQuickAddUnit, onQuickAddAll }: Props = $props();
</script>

<div class="suggestions-panel">
  <div class="suggestions-head">
    <div>
      <h3 class="suggestions-title">Sugeridas para o {curricularYear}.º ano · {SEMESTER_LABEL}</h3>
      <p class="suggestions-sub">
        Clica numa UC para adicionar de imediato ou importa todas de uma vez.
      </p>
    </div>

    <button type="button" class="add-all-btn" onclick={onQuickAddAll}>
      Adicionar todas ({recommendedUnits.length})
    </button>
  </div>

  <div class="suggestions-grid">
    {#each recommendedUnits as unit (unit.id)}
      <button type="button" class="suggestion-tile" onclick={() => onQuickAddUnit(unit)}>
        <span class="suggestion-acronym">{unit.acronym}</span>
        <span class="suggestion-info">
          <strong class="suggestion-name">{unit.name}</strong>
          <span class="suggestion-meta">{unit.ects} ECTS · {unit.semester}.º sem.</span>
        </span>
        <span class="suggestion-plus" aria-hidden="true">+</span>
      </button>
    {/each}
  </div>
</div>

<style>
  .suggestions-panel {
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .suggestions-head {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .suggestions-title {
    margin: 0;
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .suggestions-sub {
    margin: 0.15rem 0 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .add-all-btn {
    width: fit-content;
    padding: 0.45rem 0.85rem;
    border-radius: var(--radius-md);
    background-color: var(--color-load-medium-bg);
    border: 1px solid var(--color-primary);
    color: var(--color-load-medium-text);
    font-size: var(--text-xs);
    font-weight: 700;
    white-space: nowrap;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .add-all-btn:hover {
    background-color: var(--color-primary);
    color: var(--color-primary-text);
  }

  .suggestions-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-2);
  }

  .suggestion-tile {
    width: 100%;
    text-align: left;
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: 0.7rem 0.85rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .suggestion-tile:hover {
    border-color: var(--color-primary);
    background-color: var(--color-load-medium-bg);
  }

  .suggestion-acronym {
    min-width: 2.9rem;
    padding: 0.28rem 0.4rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface-muted);
    color: var(--color-text);
    font-size: var(--text-2xs);
    font-weight: 800;
    text-align: center;
    flex-shrink: 0;
  }

  .suggestion-tile:hover .suggestion-acronym {
    background-color: var(--color-hero-bg);
    color: var(--color-primary);
  }

  .suggestion-info {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
    flex: 1;
  }

  .suggestion-name {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .suggestion-meta {
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
  }

  .suggestion-plus {
    width: 1.65rem;
    height: 1.65rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border);
    color: var(--color-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-sm);
    font-weight: 700;
    flex-shrink: 0;
  }

  .suggestion-tile:hover .suggestion-plus {
    background-color: var(--color-hero-bg);
    border-color: var(--color-hero-bg);
    color: var(--color-primary);
  }

  @media (min-width: 640px) {
    .suggestions-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .suggestions-head {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }
</style>
