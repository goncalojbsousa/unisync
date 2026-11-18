<script lang="ts">
import Button from "$lib/components/ui/Button.svelte";
import { getTrackColorVar } from "$lib/dashboard/timeline";
import { DEFAULT_CLASSES, getUnitsByCourse, type SelectedUnit } from "$lib/onboarding/catalog";
import { normalizeSearchText } from "$lib/utils/text";

interface Props {
  courseId: string;
  units: SelectedUnit[];
  onChangeClass: (unitId: string, className: string) => void;
  onRemoveUnit: (unitId: string) => void;
  onOpenAddUnit: () => void;
}

let { courseId, units, onChangeClass, onRemoveUnit, onOpenAddUnit }: Props = $props();

let searchQuery = $state("");
let selectedYear = $state<number | "all">("all");

const catalogById = $derived(new Map(getUnitsByCourse(courseId).map((unit) => [unit.id, unit])));

const availableYears = $derived(
  Array.from(new Set(units.map((unit) => unit.curricularYear))).sort((a, b) => a - b)
);

const showFilters = $derived(units.length > 5 || availableYears.length > 1);

const filteredUnits = $derived.by(() => {
  const query = normalizeSearchText(searchQuery.trim());
  return units.filter((unit) => {
    if (selectedYear !== "all" && unit.curricularYear !== selectedYear) {
      return false;
    }
    if (!query) return true;
    return (
      normalizeSearchText(unit.name).includes(query) ||
      normalizeSearchText(unit.acronym).includes(query) ||
      normalizeSearchText(unit.className).includes(query)
    );
  });
});

$effect(() => {
  if (selectedYear !== "all" && !availableYears.includes(selectedYear)) {
    selectedYear = "all";
  }
});

function getClassesForUnit(unit: SelectedUnit): string[] {
  const fromCatalog = catalogById.get(unit.unitId)?.classes;
  if (fromCatalog && fromCatalog.length > 0) {
    return fromCatalog.includes(unit.className) ? fromCatalog : [unit.className, ...fromCatalog];
  }
  return DEFAULT_CLASSES.includes(unit.className as (typeof DEFAULT_CLASSES)[number])
    ? [...DEFAULT_CLASSES]
    : [unit.className, ...DEFAULT_CLASSES];
}
</script>

<section class="units-card" aria-label="As minhas unidades curriculares">
  <div class="header-row">
    <div class="header-block">
      <div class="title-line">
        <h2 class="card-title">As minhas UCs</h2>
        <span class="count-pill">{units.length} {units.length === 1 ? "UC" : "UCs"}</span>
      </div>
      <p class="card-subtitle">
        1.º semestre · As tuas turmas definem o calendário que acompanhas.
      </p>
    </div>

    <Button size="sm" onclick={onOpenAddUnit}>
      <span aria-hidden="true">+</span>
      <span>Adicionar UC</span>
    </Button>
  </div>

  {#if units.length === 0}
    <div class="empty-state">
      <span class="empty-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M4 6.5A2.5 2.5 0 0 1 6.5 4H11v16H6.5A2.5 2.5 0 0 1 4 17.5v-11ZM20 6.5A2.5 2.5 0 0 0 17.5 4H13v16h4.5a2.5 2.5 0 0 0 2.5-2.5v-11Z"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linejoin="round"
          />
        </svg>
      </span>
      <strong class="empty-title">Ainda não tens unidades curriculares associadas</strong>
      <p class="empty-desc">
        Adiciona as UCs que estás a frequentar este semestre para personalizares o teu calendário e
        acompanhares a tua carga semanal.
      </p>
    </div>
  {:else}
    {#if showFilters}
      <div class="toolbar">
        {#if availableYears.length > 1}
          <div class="year-tabs" role="tablist" aria-label="Filtrar por ano curricular">
            <button
              type="button"
              role="tab"
              aria-selected={selectedYear === "all"}
              class="year-tab"
              class:active={selectedYear === "all"}
              onclick={() => {
                selectedYear = "all";
              }}
            >
              Todas
            </button>
            {#each availableYears as year (year)}
              <button
                type="button"
                role="tab"
                aria-selected={selectedYear === year}
                class="year-tab"
                class:active={selectedYear === year}
                onclick={() => {
                  selectedYear = year;
                }}
              >
                {year}.º ano
              </button>
            {/each}
          </div>
        {/if}

        {#if units.length > 5}
          <div class="search-box">
            <svg class="search-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="4.75" stroke="currentColor" stroke-width="1.4" />
              <path
                d="M10.75 10.75L14 14"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
              />
            </svg>
            <input
              type="text"
              class="search-input"
              placeholder="Pesquisar UC ou sigla..."
              aria-label="Pesquisar unidade curricular"
              bind:value={searchQuery}
            />
          </div>
        {/if}
      </div>
    {/if}

    {#if filteredUnits.length === 0}
      <div class="no-match">
        Nenhuma UC encontrada para "{searchQuery.trim()}".
      </div>
    {:else}
      <ul class="units-list">
        {#each filteredUnits as unit, index (unit.unitId)}
          {@const classOptions = getClassesForUnit(unit)}
          <li class="unit-row">
            <div class="unit-info">
              <div class="unit-title-row">
                <span
                  class="unit-dot"
                  style={`background-color: ${getTrackColorVar(index)};`}
                  aria-hidden="true"
                ></span>
                <strong class="unit-title">{unit.name}</strong>
              </div>
              <div class="unit-meta-row">
                <span class="acronym-pill">{unit.acronym}</span>
                <span class="unit-year">{unit.curricularYear}.º ano</span>
                {#if unit.isRetake}
                  <span class="retake-pill">Em atraso</span>
                {/if}
              </div>
            </div>

            <div class="unit-controls">
              <div class="class-field">
                <label class="class-label" for="unit-class-{unit.unitId}">A tua turma</label>
                <div class="select-wrap">
                  <select
                    id="unit-class-{unit.unitId}"
                    class="class-select"
                    value={unit.className}
                    onchange={(event) => {
                      onChangeClass(unit.unitId, event.currentTarget.value);
                    }}
                  >
                    {#each classOptions as className (className)}
                      <option value={className}>{className}</option>
                    {/each}
                  </select>
                  <svg class="select-chevron" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M5.5 7.5L10 12L14.5 7.5"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <button
                type="button"
                class="remove-btn"
                title="Remover {unit.acronym}"
                onclick={() => onRemoveUnit(unit.unitId)}
              >
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 4.5H12.5M6 4.5V3.25C6 2.84 6.34 2.5 6.75 2.5H9.25C9.66 2.5 10 2.84 10 3.25V4.5M5 4.5V12.25C5 12.94 5.56 13.5 6.25 13.5H9.75C10.44 13.5 11 12.94 11 12.25V4.5"
                    stroke="currentColor"
                    stroke-width="1.3"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                <span>Remover</span>
              </button>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  {/if}

  <div class="footer-note">
    <span>Usa a mesma seleção de UC e turma da configuração inicial.</span>
    {#if showFilters && filteredUnits.length !== units.length}
      <span class="showing-count">A mostrar {filteredUnits.length} de {units.length}</span>
    {/if}
  </div>
</section>

<style>
  .units-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    padding: var(--space-4) var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    height: 100%;
  }

  .header-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .header-block {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .title-line {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 800;
    color: var(--color-text);
  }

  .count-pill {
    padding: 0.1rem 0.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
    font-size: 0.6875rem;
    font-weight: 700;
  }

  .card-subtitle {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.45;
  }

  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    flex-wrap: wrap;
    padding: 0.5rem 0.65rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
  }

  .year-tabs {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    padding: 0.15rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface-muted);
  }

  .year-tab {
    border: none;
    background: transparent;
    padding: 0.3rem 0.6rem;
    border-radius: 0.25rem;
    font-size: 0.6875rem;
    font-weight: 700;
    color: var(--color-text-secondary);
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .year-tab:hover {
    color: var(--color-text);
  }

  .year-tab.active {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .search-box {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 11rem;
    max-width: 16rem;
  }

  .search-icon {
    position: absolute;
    left: 0.65rem;
    width: 0.85rem;
    height: 0.85rem;
    color: var(--color-text-muted);
    pointer-events: none;
  }

  .search-input {
    width: 100%;
    height: 2rem;
    padding: 0 var(--space-3) 0 1.85rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-xs);
    outline: none;
    transition: border-color var(--transition-fast);
  }

  .search-input::placeholder {
    color: var(--color-text-muted);
  }

  .search-input:focus {
    border-color: var(--color-border-focus);
  }

  .empty-state {
    padding: var(--space-8) var(--space-6);
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px dashed var(--color-border-strong);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 0.4rem;
  }

  .empty-icon {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-md);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 0.25rem;
  }

  .empty-icon svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .empty-title {
    font-size: var(--text-sm);
    color: var(--color-text);
  }

  .empty-desc {
    margin: 0;
    max-width: 26rem;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.5;
  }

  .no-match {
    padding: var(--space-6);
    text-align: center;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    background-color: var(--color-surface-card);
    border-radius: var(--radius-md);
  }

  .units-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .unit-row {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: 0.75rem 0.9rem;
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .unit-row:hover {
    background-color: var(--color-surface);
    border-color: var(--color-border-strong);
  }

  .unit-info {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    min-width: 0;
  }

  .unit-title-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .unit-dot {
    width: 0.55rem;
    height: 0.55rem;
    border-radius: var(--radius-pill);
    flex-shrink: 0;
  }

  .unit-title {
    font-size: 0.84rem;
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .unit-meta-row {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    flex-wrap: wrap;
    padding-left: 1.05rem;
  }

  .acronym-pill {
    padding: 0.08rem 0.4rem;
    border-radius: 4px;
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    color: var(--color-text-secondary);
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 0.03em;
  }

  .unit-year {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .retake-pill {
    padding: 0.1rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    font-size: 0.65rem;
    font-weight: 700;
  }

  .unit-controls {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .class-field {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    flex: 1;
    max-width: 11rem;
  }

  .class-label {
    font-size: 0.65rem;
    font-weight: 700;
    color: var(--color-text-muted);
  }

  .select-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .class-select {
    width: 100%;
    height: 2rem;
    padding: 0 1.85rem 0 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-xs);
    font-weight: 600;
    appearance: none;
    cursor: pointer;
    transition: border-color var(--transition-fast);
  }

  .class-select:focus {
    outline: none;
    border-color: var(--color-border-focus);
  }

  .select-chevron {
    position: absolute;
    right: 0.55rem;
    width: 0.85rem;
    height: 0.85rem;
    color: var(--color-text-secondary);
    pointer-events: none;
  }

  .remove-btn {
    height: 2rem;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: transparent;
    padding: 0 0.55rem;
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-danger);
    flex-shrink: 0;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .remove-btn:hover {
    background-color: var(--color-danger-bg);
    border-color: var(--color-danger-border);
  }

  .remove-btn svg {
    width: 0.85rem;
    height: 0.85rem;
  }

  .footer-note {
    margin-top: auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    flex-wrap: wrap;
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border-hairline);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .showing-count {
    font-weight: 700;
    color: var(--color-text-secondary);
  }

  @media (min-width: 720px) {
    .unit-row {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
    }

    .unit-controls {
      justify-content: flex-end;
      flex-shrink: 0;
    }

    .class-field {
      width: 10.5rem;
    }
  }

  @media (min-width: 960px) {
    .units-list {
      max-height: clamp(12rem, calc(100dvh - 27.5rem), 22rem);
      overflow-y: auto;
      overscroll-behavior: contain;
      padding-right: 0.25rem;
    }
  }
</style>
