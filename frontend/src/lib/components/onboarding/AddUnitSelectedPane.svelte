<script lang="ts">
  import Button from "$lib/components/ui/Button.svelte";
  import Checkbox from "$lib/components/ui/Checkbox.svelte";
  import type { CourseUnitOption } from "$lib/onboarding/catalog";

  export interface DraftSelectionItem {
    unit: CourseUnitOption;
    className: string;
    isRetake: boolean;
  }

  interface Props {
    selectedItems: DraftSelectionItem[];
    canHaveRetakes: boolean;
    onRemove: (unit: CourseUnitOption) => void;
    onUpdateClass: (unitId: string, className: string) => void;
    onToggleRetake: (unitId: string, isRetake: boolean) => void;
    onClearAll: () => void;
    onCancel: () => void;
    onConfirm: () => void;
  }

  let {
    selectedItems,
    canHaveRetakes,
    onRemove,
    onUpdateClass,
    onToggleRetake,
    onClearAll,
    onCancel,
    onConfirm,
  }: Props = $props();

  const selectedCount = $derived(selectedItems.length);
</script>

<div class="selected-top">
  <span class="selected-kicker">SELECIONADAS · {selectedCount}</span>
  {#if selectedCount > 1}
    <button type="button" class="clear-all-btn" onclick={onClearAll}>Limpar tudo</button>
  {/if}
</div>

{#if selectedCount === 0}
  <div class="config-empty">
    <div class="empty-badge" aria-hidden="true">+</div>
    <strong>Nenhuma UC selecionada</strong>
    <p>
      Marca uma ou mais unidades curriculares à esquerda para escolheres a tua turma em cada uma.
    </p>
  </div>
{:else}
  <div class="selected-list">
    {#each selectedItems as item (item.unit.id)}
      <div class="selected-card">
        <div class="selected-card-head">
          <div class="selected-card-title">
            <span class="mini-acronym">{item.unit.acronym}</span>
            <div>
              <strong class="card-unit-name">{item.unit.name}</strong>
              <span class="card-unit-meta">
                {item.unit.curricularYear}.º ano · {item.unit.semester}.º sem.
              </span>
            </div>
          </div>
          <button
            type="button"
            class="remove-item-btn"
            onclick={() => onRemove(item.unit)}
            aria-label="Remover {item.unit.name} da seleção"
          >
            ✕
          </button>
        </div>

        <div class="class-buttons">
          {#each item.unit.classes as className (className)}
            <button
              type="button"
              class="class-btn"
              class:active={item.className === className}
              onclick={() => onUpdateClass(item.unit.id, className)}
            >
              {className}
            </button>
          {/each}
        </div>

        {#if canHaveRetakes}
          <div class="retake-inline">
            <Checkbox
              id="uc-retake-{item.unit.id}"
              label="Cadeira em atraso"
              bind:checked={() => item.isRetake, (value) => onToggleRetake(item.unit.id, value)}
            />
          </div>
        {/if}
      </div>
    {/each}
  </div>
{/if}

<div class="modal-actions">
  <Button variant="ghost" onclick={onCancel}>Cancelar</Button>
  <Button disabled={selectedCount === 0} onclick={onConfirm}>
    {#if selectedCount === 0}
      <span>Adicionar UCs</span>
    {:else if selectedCount === 1}
      <span>Adicionar 1 UC</span>
    {:else}
      <span>Adicionar {selectedCount} UCs</span>
    {/if}
  </Button>
</div>

<style>
  .selected-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .selected-kicker {
    font-size: var(--text-eyebrow);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .clear-all-btn {
    border: none;
    background: transparent;
    padding: 0;
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-secondary);
  }

  .clear-all-btn:hover {
    color: var(--color-danger);
    text-decoration: underline;
  }

  .config-empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: var(--space-2);
    padding: var(--space-8) var(--space-4);
    border-radius: var(--radius-md);
    border: 1px dashed var(--color-border-strong);
    background-color: var(--color-surface);
  }

  .empty-badge {
    width: 2.25rem;
    height: 2.25rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-lg);
    font-weight: 700;
  }

  .config-empty strong {
    font-size: var(--text-sm);
    color: var(--color-text);
  }

  .config-empty p {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.45;
    max-width: 16rem;
  }

  .selected-list {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    max-height: 22rem;
    overflow-y: auto;
    padding-right: 0.15rem;
  }

  .selected-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: var(--space-3);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .selected-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .selected-card-title {
    display: flex;
    align-items: flex-start;
    gap: var(--space-2);
    min-width: 0;
  }

  .mini-acronym {
    padding: 0.15rem 0.4rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-hero-bg);
    color: var(--color-primary);
    font-size: var(--text-2xs);
    font-weight: 800;
    flex-shrink: 0;
    margin-top: 0.1rem;
  }

  .card-unit-name {
    display: block;
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .card-unit-meta {
    display: block;
    font-size: var(--text-eyebrow);
    color: var(--color-text-muted);
  }

  .remove-item-btn {
    border: none;
    background: transparent;
    color: var(--color-text-muted);
    font-size: var(--text-xs);
    padding: 0.15rem 0.25rem;
    line-height: 1;
    flex-shrink: 0;
  }

  .remove-item-btn:hover {
    color: var(--color-danger);
  }

  .class-buttons {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.35rem;
  }

  .class-btn {
    height: 2rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-bg-subtle);
    font-size: var(--text-eyebrow);
    font-weight: 700;
    color: var(--color-text);
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast);
  }

  .class-btn:hover {
    border-color: var(--color-border-strong);
  }

  .class-btn.active {
    background-color: var(--color-hero-bg);
    border-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .retake-inline {
    padding-top: 0.15rem;
  }

  .modal-actions {
    margin-top: auto;
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--space-3);
  }
</style>
