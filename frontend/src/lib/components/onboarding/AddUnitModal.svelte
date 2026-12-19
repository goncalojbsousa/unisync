<script lang="ts">
  import { ACTIVE_SEMESTER } from "@unisync/shared/semester";
  import { CURRICULAR_YEAR_OPTIONS } from "$lib/auth/constants";
  import AddUnitSelectedPane, {
    type DraftSelectionItem,
  } from "$lib/components/onboarding/AddUnitSelectedPane.svelte";
  import SplitModal from "$lib/components/ui/SplitModal.svelte";
  import {
    type CourseUnitOption,
    getCourseLabel,
    getUnitsByCourse,
    type SelectedUnit,
    toSelectedUnit,
  } from "$lib/onboarding/catalog";

  interface Props {
    open: boolean;
    courseId: string;
    studentYear: number;
    existingUnitIds: string[];
    onClose: () => void;
    onAdd: (units: SelectedUnit[]) => void;
  }

  let { open, courseId, studentYear, existingUnitIds, onClose, onAdd }: Props = $props();

  let query = $state("");
  let yearFilter = $state("all");
  let selectedMap = $state<Record<string, DraftSelectionItem>>({});

  const yearFilters = [{ value: "all", label: "Todos" }, ...CURRICULAR_YEAR_OPTIONS] as const;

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
  const canHaveRetakes = $derived(studentYear > 1);
  const modalSubtitle = $derived(
    `${getCourseLabel(courseId)} · ${studentYear}.º ano · ${ACTIVE_SEMESTER.academicYear} · Podes selecionar várias de uma vez`
  );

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
    selectedMap = { ...selectedMap, [unitId]: { ...current, className } };
  }

  function toggleRetake(unitId: string, isRetake: boolean) {
    const current = selectedMap[unitId];
    if (!current) return;
    selectedMap = { ...selectedMap, [unitId]: { ...current, isRetake } };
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
        ...toSelectedUnit(unit, studentYear, className),
        isRetake: canHaveRetakes ? isRetake : false,
      }))
    );

    resetAndClose();
  }
</script>

<SplitModal
  {open}
  titleId="add-uc-title"
  title="Adicionar unidades curriculares"
  subtitle={modalSubtitle}
  previewLabel="Unidades curriculares selecionadas"
  onClose={resetAndClose}
>
  {#snippet details()}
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
      >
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
      <div class="results-list">
        {#each filteredUnits as unit (unit.id)}
          {@const isSelected = Boolean(selectedMap[unit.id])}
          <button
            type="button"
            aria-pressed={isSelected}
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
                <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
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
  {/snippet}

  {#snippet preview()}
    <AddUnitSelectedPane
      {selectedItems}
      {canHaveRetakes}
      onRemove={toggleUnit}
      onUpdateClass={updateClass}
      onToggleRetake={toggleRetake}
      onClearAll={() => {
        selectedMap = {};
      }}
      onCancel={resetAndClose}
      onConfirm={handleConfirm}
    />
  {/snippet}
</SplitModal>

<style>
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
    font-size: var(--text-eyebrow);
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
</style>
