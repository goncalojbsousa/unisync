<script lang="ts">
  import RecommendedUnitsPanel from "$lib/components/onboarding/RecommendedUnitsPanel.svelte";
  import SelectedUnitRow from "$lib/components/onboarding/SelectedUnitRow.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import type { CourseUnitOption, SelectedUnit } from "$lib/onboarding/catalog";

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
</script>

<section class="card">
  <div class="card-head-row">
    <div class="card-header">
      <span class="card-icon" aria-hidden="true">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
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

    <button type="button" class="add-pill-btn" onclick={onOpenAddModal}>+ Adicionar UC</button>
  </div>

  {#if units.length > 0}
    <div class="units-list">
      {#each units as unit (unit.unitId)}
        <SelectedUnitRow {unit} onUpdateClass={onUpdateUnitClass} onRemove={onRemoveUnit} />
      {/each}
    </div>
  {/if}

  {#if recommendedUnits.length > 0}
    <RecommendedUnitsPanel
      {curricularYear}
      {recommendedUnits}
      {onQuickAddUnit}
      onQuickAddAll={onQuickAddAllRecommended}
    />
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
    border: 0;
    border-top: 1px solid var(--color-rule);
    border-radius: 0;
    padding: var(--space-5) 0 0;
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
    font-size: var(--text-2xs);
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
    .card-footer {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }
</style>
