<script lang="ts">
import Button from "$lib/components/ui/Button.svelte";
import Checkbox from "$lib/components/ui/Checkbox.svelte";
import {
  type CourseUnitOption,
  getCourseLabel,
  getUnitsByCourse,
  type SelectedUnit,
} from "$lib/onboarding/catalog";

interface Props {
  open: boolean;
  courseId: string;
  studentYear: number;
  existingUnitIds: string[];
  onClose: () => void;
  onAdd: (units: SelectedUnit[]) => void;
}

interface DraftSelectionItem {
  unit: CourseUnitOption;
  className: string;
  isRetake: boolean;
}

let { open, courseId, studentYear, existingUnitIds, onClose, onAdd }: Props = $props();

let query = $state("");
let yearFilter = $state("all");
let selectedMap = $state<Record<string, DraftSelectionItem>>({});

const yearFilters = [
  { value: "all", label: "Todos" },
  { value: "1", label: "1.º ano" },
  { value: "2", label: "2.º ano" },
  { value: "3", label: "3.º ano" },
] as const;

const availableUnits = $derived(
  getUnitsByCourse(courseId).filter((unit) => !existingUnitIds.includes(unit.id))
);

const filteredUnits = $derived(
  availableUnits.filter((unit) => {
    if (yearFilter !== "all" && String(unit.curricularYear) !== yearFilter) return false;

    const term = query.trim().toLowerCase();
    if (!term) return true;
    return unit.name.toLowerCase().includes(term) || unit.acronym.toLowerCase().includes(term);
  })
);

const selectedItems = $derived(Object.values(selectedMap));
const selectedCount = $derived(selectedItems.length);
const canHaveRetakes = $derived(studentYear > 1);

function toggleUnit(unit: CourseUnitOption) {
  if (selectedMap[unit.id]) {
    const { [unit.id]: _, ...rest } = selectedMap;
    selectedMap = rest;
    return;
  }

  selectedMap = {
    ...selectedMap,
    [unit.id]: {
      unit,
      className: unit.classes[0] ?? "Turma A",
      isRetake: canHaveRetakes && unit.curricularYear < studentYear,
    },
  };
}

function updateClass(unitId: string, className: string) {
  const current = selectedMap[unitId];
  if (!current) return;
  current.className = className;
}

function clearSelection() {
  selectedMap = {};
}

function resetAndClose() {
  query = "";
  yearFilter = "all";
  selectedMap = {};
  onClose();
}

function handleConfirm() {
  if (selectedItems.length === 0) return;

  onAdd(
    selectedItems.map(({ unit, className, isRetake }) => ({
      unitId: unit.id,
      acronym: unit.acronym,
      name: unit.name,
      curricularYear: unit.curricularYear,
      className,
      isRetake: canHaveRetakes ? isRetake : false,
    }))
  );

  resetAndClose();
}

function handleKeydown(event: KeyboardEvent) {
  if (open && event.key === "Escape") {
    resetAndClose();
  }
}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="backdrop"
    onclick={(event) => {
      if (event.target === event.currentTarget) resetAndClose();
    }}
  >
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="add-uc-title">
      <header class="modal-header">
        <div class="header-copy">
          <h2 id="add-uc-title" class="modal-title">Adicionar unidades curriculares</h2>
          <p class="modal-meta">
            {getCourseLabel(courseId)} · {studentYear}.º ano · 2025/26 · Podes selecionar várias de
            uma vez
          </p>
        </div>

        <button class="close-btn" type="button" onclick={resetAndClose} aria-label="Fechar modal">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </header>

      <div class="modal-body">
        <!-- Coluna esquerda: pesquisa + filtro rápido + seleção múltipla -->
        <section class="catalog-pane" aria-label="Catálogo de unidades curriculares">
          <div class="search-box">
            <svg class="search-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" stroke-width="1.6" />
              <path
                d="M13.2 13.2L16.8 16.8"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
              />
            </svg>
            <input
              id="uc-search"
              type="search"
              class="search-input"
              placeholder="Pesquisar por nome ou sigla (ex.: SIR, Redes...)"
              bind:value={query}
            />
            {#if query}
              <button
                type="button"
                class="clear-search"
                onclick={() => {
                  query = "";
                }}
                aria-label="Limpar pesquisa"
              >
                ✕
              </button>
            {/if}
          </div>

          <div class="filter-bar">
            <div class="year-pills" role="tablist" aria-label="Filtrar por ano curricular">
              {#each yearFilters as item (item.value)}
                <button
                  type="button"
                  role="tab"
                  aria-selected={yearFilter === item.value}
                  class="year-pill"
                  class:active={yearFilter === item.value}
                  onclick={() => {
                    yearFilter = item.value;
                  }}
                >
                  {item.label}
                </button>
              {/each}
            </div>

            <span class="results-count">
              {filteredUnits.length} {filteredUnits.length === 1 ? "UC" : "UCs"}
            </span>
          </div>

          {#if filteredUnits.length === 0}
            <div class="empty-results">
              <strong>Sem resultados</strong>
              <p>
                {#if availableUnits.length === 0}
                  Já adicionaste todas as unidades curriculares disponíveis no catálogo.
                {:else}
                  Tenta limpar a pesquisa ou selecionar outro ano curricular.
                {/if}
              </p>
            </div>
          {:else}
            <div class="results-list" role="group" aria-label="Unidades curriculares disponíveis">
              {#each filteredUnits as unit (unit.id)}
                {@const isSelected = Boolean(selectedMap[unit.id])}
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isSelected}
                  class="unit-option"
                  class:selected={isSelected}
                  onclick={() => toggleUnit(unit)}
                >
                  <span class="acronym-badge">{unit.acronym}</span>
                  <span class="unit-info">
                    <strong class="unit-name">{unit.name}</strong>
                    <span class="unit-sub">
                      {unit.curricularYear}.º ano · {unit.semester}.º semestre · {unit.ects} ECTS
                      {#if unit.curricularYear < studentYear}
                        · Ano anterior
                      {/if}
                    </span>
                  </span>
                  <span class="check-box" class:checked={isSelected} aria-hidden="true">
                    {#if isSelected}
                      <svg viewBox="0 0 12 12" fill="none">
                        <path
                          d="M2.5 6.2L5 8.7L9.5 3.6"
                          stroke="currentColor"
                          stroke-width="1.9"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </svg>
                    {/if}
                  </span>
                </button>
              {/each}
            </div>
          {/if}
        </section>

        <!-- Coluna direita: lista de UCs selecionadas e respetivas turmas -->
        <aside class="config-pane" aria-label="Unidades curriculares selecionadas">
          <div class="selected-top">
            <span class="selected-kicker">
              SELECIONADAS · {selectedCount}
            </span>
            {#if selectedCount > 1}
              <button type="button" class="clear-all-btn" onclick={clearSelection}>
                Limpar tudo
              </button>
            {/if}
          </div>

          {#if selectedCount === 0}
            <div class="config-empty">
              <div class="empty-badge" aria-hidden="true">+</div>
              <strong>Nenhuma UC selecionada</strong>
              <p>
                Marca uma ou mais unidades curriculares à esquerda para escolheres a tua turma em
                cada uma.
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
                      onclick={() => toggleUnit(item.unit)}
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
                        onclick={() => updateClass(item.unit.id, className)}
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
                        bind:checked={selectedMap[item.unit.id].isRetake}
                      />
                    </div>
                  {/if}
                </div>
              {/each}
            </div>
          {/if}

          <div class="modal-actions">
            <Button variant="ghost" onclick={resetAndClose}>Cancelar</Button>
            <Button disabled={selectedCount === 0} onclick={handleConfirm}>
              {#if selectedCount === 0}
                <span>Adicionar UCs</span>
              {:else if selectedCount === 1}
                <span>Adicionar 1 UC</span>
              {:else}
                <span>Adicionar {selectedCount} UCs</span>
              {/if}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 40;
    background-color: rgba(31, 31, 29, 0.55);
    backdrop-filter: blur(2px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--space-4);
  }

  .modal {
    width: 100%;
    max-width: 54rem;
    max-height: 90vh;
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .modal-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-5) var(--space-6);
    border-bottom: 1px solid var(--color-border);
  }

  .header-copy {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .modal-title {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 800;
    letter-spacing: -0.015em;
    color: var(--color-text);
  }

  .modal-meta {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .close-btn {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    background: transparent;
    color: var(--color-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .close-btn:hover {
    background-color: var(--color-surface-muted);
    color: var(--color-text);
  }

  .close-btn svg {
    width: 1.15rem;
    height: 1.15rem;
  }

  .modal-body {
    display: grid;
    grid-template-columns: 1fr;
    overflow-y: auto;
    min-height: 0;
  }

  /* Coluna esquerda: catálogo */
  .catalog-pane {
    padding: var(--space-5) var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-height: 0;
  }

  .search-box {
    position: relative;
    display: flex;
    align-items: center;
  }

  .search-icon {
    position: absolute;
    left: 0.85rem;
    width: 1rem;
    height: 1rem;
    color: var(--color-text-muted);
    pointer-events: none;
  }

  .search-input {
    width: 100%;
    height: 2.65rem;
    padding: 0 2.25rem 0 2.45rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-sm);
    transition: border-color var(--transition-fast);
  }

  .search-input::placeholder {
    color: var(--color-text-muted);
  }

  .search-input:focus {
    outline: none;
    border-color: var(--color-border-focus);
  }

  .clear-search {
    position: absolute;
    right: 0.65rem;
    border: none;
    background: transparent;
    color: var(--color-text-muted);
    font-size: var(--text-xs);
    padding: 0.25rem;
  }

  .clear-search:hover {
    color: var(--color-text);
  }

  .filter-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .year-pills {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    flex-wrap: wrap;
  }

  .year-pill {
    padding: 0.35rem 0.7rem;
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 600;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast);
  }

  .year-pill:hover {
    background-color: var(--color-bg-subtle);
    color: var(--color-text);
  }

  .year-pill.active {
    background-color: var(--color-hero-bg);
    border-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .results-count {
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-muted);
  }

  .empty-results {
    padding: var(--space-8) var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    border: 1px dashed var(--color-border-strong);
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .empty-results strong {
    font-size: var(--text-sm);
    color: var(--color-text);
  }

  .empty-results p {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .results-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    max-height: 24rem;
    overflow-y: auto;
    padding-right: 0.15rem;
  }

  .unit-option {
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
      background-color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .unit-option:hover {
    background-color: var(--color-bg-subtle);
    border-color: var(--color-border-strong);
  }

  .unit-option.selected {
    background-color: var(--color-load-medium-bg);
    border-color: var(--color-primary);
  }

  .acronym-badge {
    min-width: 3.1rem;
    padding: 0.3rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface-muted);
    color: var(--color-text);
    font-size: 0.6875rem;
    font-weight: 800;
    text-align: center;
    flex-shrink: 0;
  }

  .unit-option.selected .acronym-badge {
    background-color: var(--color-hero-bg);
    color: var(--color-primary);
  }

  .unit-info {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
    flex: 1;
  }

  .unit-name {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .unit-sub {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .unit-option.selected .unit-sub {
    color: var(--color-load-medium-text);
  }

  .check-box {
    width: 1.15rem;
    height: 1.15rem;
    border-radius: var(--radius-sm);
    border: 1.5px solid var(--color-border-strong);
    background-color: var(--color-surface);
    color: var(--color-hero-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .check-box.checked {
    background-color: var(--color-hero-bg);
    border-color: var(--color-hero-bg);
  }

  .check-box svg {
    width: 0.75rem;
    height: 0.75rem;
  }

  /* Coluna direita: UCs selecionadas */
  .config-pane {
    background-color: var(--color-bg-subtle);
    border-top: 1px solid var(--color-border);
    padding: var(--space-5) var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-height: 0;
  }

  .selected-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .selected-kicker {
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.06em;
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
    font-size: 0.625rem;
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
    font-size: 0.6875rem;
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
    font-size: 0.6875rem;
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

  @media (min-width: 760px) {
    .modal-body {
      grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
      overflow: hidden;
    }

    .config-pane {
      border-top: none;
      border-left: 1px solid var(--color-border);
    }
  }
</style>
