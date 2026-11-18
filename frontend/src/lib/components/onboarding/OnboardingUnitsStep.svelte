<script lang="ts">
import Button from "$lib/components/ui/Button.svelte";
import {
  COURSE_UNITS_CATALOG,
  type CourseUnitOption,
  DEFAULT_CLASSES,
  type SelectedUnit,
} from "$lib/onboarding/catalog";

interface Props {
  courseLabel: string;
  curricularYear: string;
  units: SelectedUnit[];
  recommendedUnits: CourseUnitOption[];
  totalEcts: number;
  onOpenAddModal: () => void;
  onQuickAddUnit: (unit: CourseUnitOption) => void;
  onQuickAddAllRecommended: () => void;
  onUpdateUnitClass: (unitId: string, className: string) => void;
  onRemoveUnit: (unitId: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

let {
  courseLabel,
  curricularYear,
  units,
  recommendedUnits,
  totalEcts,
  onOpenAddModal,
  onQuickAddUnit,
  onQuickAddAllRecommended,
  onUpdateUnitClass,
  onRemoveUnit,
  onBack,
  onContinue,
}: Props = $props();

function getUnitClasses(unitId: string): readonly string[] {
  return COURSE_UNITS_CATALOG.find((item) => item.id === unitId)?.classes ?? DEFAULT_CLASSES;
}
</script>

<section class="card">
  <div class="card-head-row">
    <div class="card-header">
      <span class="card-icon" aria-hidden="true">
        <svg viewBox="0 0 20 20" fill="none">
          <path
            d="M3.5 5.5C3.5 4.8 4.1 4.2 4.8 4.2H8.8C9.5 4.2 10 4.8 10 5.5V15.8C10 15.1 9.5 14.5 8.8 14.5H4.8C4.1 14.5 3.5 15.1 3.5 15.8V5.5Z"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linejoin="round"
          />
          <path
            d="M16.5 5.5C16.5 4.8 15.9 4.2 15.2 4.2H11.2C10.5 4.2 10 4.8 10 5.5V15.8C10 15.1 10.5 14.5 11.2 14.5H15.2C15.9 14.5 16.5 15.1 16.5 15.8V5.5Z"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linejoin="round"
          />
        </svg>
      </span>
      <div>
        <div class="title-with-count">
          <h2 class="card-title">As tuas UCs</h2>
          <span class="count-pill">
            {units.length} {units.length === 1 ? "UC" : "UCs"}
            {#if totalEcts > 0}
              · {totalEcts} ECTS
            {/if}
          </span>
        </div>
        <p class="card-meta">{courseLabel} · {curricularYear}.º ano · 1.º semestre</p>
      </div>
    </div>

    <button type="button" class="add-pill-btn" onclick={onOpenAddModal}>
      + Adicionar UC
    </button>
  </div>

  {#if units.length > 0}
    <div class="units-list">
      {#each units as unit (unit.unitId)}
        <div class="unit-card">
          <div class="unit-main">
            <span class="unit-acronym-badge">{unit.acronym}</span>
            <div class="unit-details">
              <strong class="unit-name">{unit.name}</strong>
              <div class="unit-meta-row">
                <span class="unit-meta">{unit.curricularYear}.º ano</span>
                {#if unit.isRetake}
                  <span class="retake-pill">Em atraso</span>
                {/if}
              </div>
            </div>
          </div>

          <div class="unit-controls">
            <div class="class-segmented" role="group" aria-label="Turma de {unit.name}">
              <span class="seg-prefix" aria-hidden="true">Turma</span>
              {#each getUnitClasses(unit.unitId) as classOption (classOption)}
                <button
                  type="button"
                  class="seg-btn"
                  class:active={unit.className === classOption}
                  onclick={() => onUpdateUnitClass(unit.unitId, classOption)}
                >
                  {classOption.replace("Turma ", "")}
                </button>
              {/each}
            </div>

            <button
              type="button"
              class="remove-icon-btn"
              onclick={() => onRemoveUnit(unit.unitId)}
              aria-label="Remover {unit.name}"
              title="Remover UC"
            >
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M4.5 5.5H15.5M8 5.5V4.2C8 3.8 8.3 3.5 8.7 3.5H11.3C11.7 3.5 12 3.8 12 4.2V5.5M6.2 5.5L6.8 15.2C6.8 15.9 7.4 16.5 8.1 16.5H11.9C12.6 16.5 13.2 15.9 13.2 15.2L13.8 5.5"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      {/each}
    </div>
  {/if}

  {#if recommendedUnits.length > 0}
    <div class="suggestions-panel">
      <div class="suggestions-head">
        <div>
          <h3 class="suggestions-title">
            Sugeridas para o {curricularYear}.º ano · 1.º semestre
          </h3>
          <p class="suggestions-sub">
            Clica numa UC para adicionar de imediato ou importa todas de uma vez.
          </p>
        </div>

        <button type="button" class="add-all-btn" onclick={onQuickAddAllRecommended}>
          Adicionar todas ({recommendedUnits.length})
        </button>
      </div>

      <div class="suggestions-grid">
        {#each recommendedUnits as unit (unit.id)}
          <button type="button" class="suggestion-tile" onclick={() => onQuickAddUnit(unit)}>
            <span class="suggestion-acronym">{unit.acronym}</span>
            <span class="suggestion-info">
              <strong class="suggestion-name">{unit.name}</strong>
              <span class="suggestion-meta">{unit.ects} ECTS · 1.º sem.</span>
            </span>
            <span class="suggestion-plus" aria-hidden="true">+</span>
          </button>
        {/each}
      </div>
    </div>
  {:else if units.length === 0}
    <div class="empty-state">
      <h3 class="empty-title">Ainda não adicionaste UCs.</h3>
      <p class="empty-desc">
        Abre o catálogo completo para escolheres as tuas unidades curriculares e turmas.
      </p>
      <Button variant="ghost" onclick={onOpenAddModal}>+ Adicionar UC</Button>
    </div>
  {/if}

  <div class="card-footer">
    <Button variant="ghost" onclick={onBack}>Voltar</Button>
    <Button disabled={units.length === 0} onclick={onContinue}>
      <span>Rever resumo</span>
      <span aria-hidden="true">→</span>
    </Button>
  </div>
</section>

<style>
  .card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .card-head-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .card-icon {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-md);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .card-icon svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .title-with-count {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .card-title {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 700;
    color: var(--color-text);
  }

  .count-pill {
    padding: 0.15rem 0.55rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
    font-size: 0.6875rem;
    font-weight: 700;
  }

  .card-meta {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .add-pill-btn {
    padding: 0.45rem 0.85rem;
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border-strong);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .add-pill-btn:hover {
    background-color: var(--color-surface-muted);
  }

  .units-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    max-height: min(21rem, 42vh);
    overflow-y: auto;
    padding-right: 0.2rem;
  }

  .unit-card {
    padding: 0.65rem 0.9rem;
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .unit-main {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-width: 0;
  }

  .unit-acronym-badge {
    min-width: 3rem;
    padding: 0.35rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-hero-bg);
    color: var(--color-primary);
    font-size: 0.6875rem;
    font-weight: 800;
    text-align: center;
    flex-shrink: 0;
  }

  .unit-details {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .unit-name {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .unit-meta-row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .unit-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .retake-pill {
    width: fit-content;
    padding: 0.12rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    font-size: 0.625rem;
    font-weight: 700;
  }

  .unit-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    flex-shrink: 0;
  }

  .class-segmented {
    display: inline-flex;
    align-items: center;
    padding: 0.2rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    gap: 0.2rem;
  }

  .seg-prefix {
    padding: 0 0.45rem 0 0.5rem;
    font-size: 0.6875rem;
    font-weight: 600;
    color: var(--color-text-muted);
    user-select: none;
  }

  .seg-btn {
    min-width: 2rem;
    height: 1.85rem;
    padding: 0 0.55rem;
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 700;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .seg-btn:hover {
    color: var(--color-text);
    background-color: var(--color-bg-subtle);
  }

  .seg-btn.active {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .remove-icon-btn {
    width: 2.15rem;
    height: 2.15rem;
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    background: transparent;
    color: var(--color-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .remove-icon-btn:hover {
    background-color: var(--color-danger-bg);
    border-color: var(--color-alert-border);
    color: var(--color-danger);
  }

  .remove-icon-btn svg {
    width: 1.05rem;
    height: 1.05rem;
  }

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
    font-size: 0.6875rem;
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
    font-size: 0.6875rem;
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

  .empty-state {
    padding: var(--space-6) var(--space-4);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: var(--space-3);
  }

  .empty-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
  }

  .empty-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    max-width: 24rem;
  }

  .card-footer {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding-top: var(--space-5);
    border-top: 1px solid var(--color-border);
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

    .card-footer {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }

    .unit-card {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }
</style>
