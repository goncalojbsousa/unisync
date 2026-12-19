<script lang="ts">
  import UnitRow from "$lib/components/onboarding/UnitRow.svelte";
  import { getClassesForUnit, type SelectedUnit } from "$lib/onboarding/catalog";

  interface Props {
    unit: SelectedUnit;
    onUpdateClass: (unitId: string, className: string) => void;
    onRemove: (unitId: string) => void;
  }

  let { unit, onUpdateClass, onRemove }: Props = $props();
</script>

<UnitRow {unit}>
  <div class="unit-controls">
    <fieldset class="class-segmented">
      <legend class="sr-only">Turma de {unit.name}</legend>
      <span class="seg-prefix" aria-hidden="true">Turma</span>
      {#each getClassesForUnit(unit.unitId) as classOption (classOption)}
        <button
          type="button"
          class="seg-btn"
          class:active={unit.className === classOption}
          onclick={() => onUpdateClass(unit.unitId, classOption)}
        >
          {classOption.replace("Turma ", "")}
        </button>
      {/each}
    </fieldset>

    <button
      type="button"
      class="remove-icon-btn"
      onclick={() => onRemove(unit.unitId)}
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
</UnitRow>

<style>
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .unit-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    flex-shrink: 0;
  }

  .class-segmented {
    margin: 0;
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
    font-size: var(--text-2xs);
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
</style>
