<script lang="ts">
  import { SEMESTER_LABEL } from "@unisync/shared/semester";
  import OnboardingCard from "$lib/components/onboarding/OnboardingCard.svelte";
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

  const count = $derived(
    `${units.length} ${units.length === 1 ? "UC" : "UCs"}${totalEcts > 0 ? ` · ${totalEcts} ECTS` : ""}`
  );
</script>

<OnboardingCard
  title="As tuas UCs"
  meta={`${courseLabel} · ${curricularYear}.º ano · ${SEMESTER_LABEL}`}
  {count}
>
  {#snippet icon()}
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
  {/snippet}
  {#snippet headerAction()}
    <button type="button" class="add-pill-btn" onclick={onOpenAddModal}>+ Adicionar UC</button>
  {/snippet}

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

  {#snippet footer()}
    <Button variant="ghost" onclick={onBack}>Voltar</Button>
    <Button disabled={units.length === 0} onclick={onContinue}>
      <span>Rever resumo</span>
      <span aria-hidden="true">→</span>
    </Button>
  {/snippet}
</OnboardingCard>

<style>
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
</style>
