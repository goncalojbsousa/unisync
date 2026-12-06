<script lang="ts">
  import ProfileSection from "$lib/components/profile/ProfileSection.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import ListSlider from "$lib/components/ui/ListSlider.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import SegmentedControl from "$lib/components/ui/SegmentedControl.svelte";
  import { getUcColors } from "$lib/dashboard/timeline";
  import {
    getClassesForUnit as getCatalogClasses,
    type SelectedUnit,
  } from "$lib/onboarding/catalog";
  import { normalizeSearchText } from "$lib/utils/text";

  interface Props {
    courseId: string;
    units: SelectedUnit[];
    assessmentsCount: number;
    onChangeClass: (unitId: string, className: string) => void;
    onRemoveUnit: (unitId: string) => void;
    onOpenAddUnit: () => void;
  }

  let { units, assessmentsCount, onChangeClass, onRemoveUnit, onOpenAddUnit }: Props = $props();

  const PAGE_SIZE = 4;

  let searchQuery = $state("");
  let selectedYear = $state("all");
  let currentPage = $state(1);

  const availableYears = $derived(
    Array.from(new Set(units.map((unit) => unit.curricularYear))).sort((a, b) => a - b)
  );
  const yearOptions = $derived([
    { value: "all", label: "Todas" },
    ...availableYears.map((year) => ({ value: String(year), label: `${year}.º ano` })),
  ]);
  const retakeUnits = $derived(units.filter((unit) => unit.isRetake));
  const baseClass = $derived(units.find((unit) => !unit.isRetake)?.className || "—");

  const filteredUnits = $derived.by(() => {
    const query = normalizeSearchText(searchQuery.trim());
    return units.filter((unit) => {
      if (selectedYear !== "all" && String(unit.curricularYear) !== selectedYear) return false;
      if (!query) return true;
      return (
        normalizeSearchText(unit.name).includes(query) ||
        normalizeSearchText(unit.acronym).includes(query) ||
        normalizeSearchText(unit.className).includes(query)
      );
    });
  });

  const totalPages = $derived(Math.max(1, Math.ceil(filteredUnits.length / PAGE_SIZE)));
  const safePage = $derived(Math.min(currentPage, totalPages));
  const pagedUnits = $derived(
    filteredUnits.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  );

  $effect(() => {
    if (selectedYear !== "all" && !availableYears.includes(Number(selectedYear))) {
      selectedYear = "all";
    }
  });

  $effect(() => {
    searchQuery;
    selectedYear;
    currentPage = 1;
  });

  $effect(() => {
    if (currentPage > totalPages) {
      currentPage = totalPages;
    }
  });

  function getClassesForUnit(unit: SelectedUnit): string[] {
    const fromCatalog = getCatalogClasses(unit.unitId);
    return fromCatalog.includes(unit.className) ? fromCatalog : [unit.className, ...fromCatalog];
  }

  function colorFor(unit: SelectedUnit): string {
    return getUcColors(units.findIndex((u) => u.unitId === unit.unitId)).color;
  }
</script>

<ProfileSection
  label="01 · Inscrição"
  title="As minhas UCs"
  description="A turma de cada unidade curricular define o calendário e as avaliações que vês."
>
  {#snippet intro()}
    <div class="add">
      <Button variant="dark" size="lg" onclick={onOpenAddUnit}>
        <svg class="plus" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M8 3.5v9M3.5 8h9"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
        Adicionar UC
      </Button>
    </div>
    <dl class="stats">
      <div>
        <MonoLabel as="dt">Inscritas</MonoLabel>
        <dd>{units.length} {units.length === 1 ? "UC" : "UCs"} · 1.º sem.</dd>
      </div>
      <div>
        <MonoLabel as="dt">Em atraso</MonoLabel>
        <dd class:late={retakeUnits.length > 0}>
          {retakeUnits.length === 0
            ? "Nenhuma"
            : `${retakeUnits.length} ${retakeUnits.length === 1 ? "UC" : "UCs"} (${retakeUnits.map((u) => u.acronym).join(", ")})`}
        </dd>
      </div>
      <div>
        <MonoLabel as="dt">Avaliações</MonoLabel>
        <dd class="num">{assessmentsCount} no semestre</dd>
      </div>
      <div>
        <MonoLabel as="dt">Turma base</MonoLabel>
        <dd>{baseClass}</dd>
      </div>
    </dl>
  {/snippet}

  {#if units.length === 0}
    <div class="empty">
      <strong>Ainda não tens unidades curriculares associadas</strong>
      <p>
        Adiciona as UCs que estás a frequentar este semestre para personalizares o teu calendário e
        acompanhares a tua carga semanal.
      </p>
    </div>
  {:else}
    {#if units.length > 4 || availableYears.length > 1}
      <div class="toolbar">
        {#if availableYears.length > 1}
          <SegmentedControl
            options={yearOptions}
            bind:value={selectedYear}
            label="Ano curricular"
          />
        {/if}
        {#if units.length > 4}
          <input
            type="search"
            class="search"
            placeholder="Pesquisar UC ou sigla…"
            aria-label="Pesquisar unidade curricular"
            bind:value={searchQuery}
          >
        {/if}
      </div>
    {/if}

    {#if filteredUnits.length === 0}
      <p class="no-match">Nenhuma UC encontrada para "{searchQuery.trim()}".</p>
    {:else}
      <ul class="ucs">
        {#each pagedUnits as unit (unit.unitId)}
          {@const classOptions = getClassesForUnit(unit)}
          <li class="uc-c">
            <div class="uc-top">
              <span class="code">
                <i style={`background-color: ${colorFor(unit)};`} aria-hidden="true"></i>
                {unit.acronym}
              </span>
              <span class="yr" class:late={unit.isRetake}>
                {unit.curricularYear}.º ano · {unit.isRetake ? "em atraso" : "1.º sem."}
              </span>
            </div>
            <h3>{unit.name}</h3>
            <div class="uc-act">
              <label class="sel">
                <span class="visually-hidden">Turma de {unit.acronym}</span>
                <select
                  value={unit.className}
                  onchange={(event) => onChangeClass(unit.unitId, event.currentTarget.value)}
                >
                  {#each classOptions as option (option)}
                    <option value={option}>{option}</option>
                  {/each}
                </select>
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4.5 6.5L8 10l3.5-3.5"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </label>
              <button
                type="button"
                class="rm"
                aria-label={`Remover ${unit.acronym}`}
                onclick={() => onRemoveUnit(unit.unitId)}
              >
                Remover
              </button>
            </div>
          </li>
        {/each}
      </ul>

      {#if totalPages > 1}
        <div class="slider-wrap">
          <ListSlider
            totalItems={filteredUnits.length}
            pageSize={PAGE_SIZE}
            bind:currentPage
            label="Navegação das unidades curriculares"
          />
        </div>
      {/if}
    {/if}
  {/if}
</ProfileSection>

<style>
  .add {
    margin-top: 1.375rem;
  }

  .plus {
    color: var(--color-primary);
  }

  .stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-5) var(--space-6);
    margin: 1.75rem 0 0;
    padding-top: var(--space-6);
    border-top: 1px solid var(--color-border);
  }

  .stats dd {
    margin: 5px 0 0;
    font-size: 1.0625rem;
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  .stats .late {
    color: var(--color-danger);
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin-bottom: var(--space-4);
  }

  .search {
    height: var(--button-height);
    min-width: 14rem;
    padding: 0 var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
    font-size: var(--text-sm);
  }

  .ucs {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    border-top: 1px solid var(--color-rule);
  }

  .uc-c {
    padding: var(--space-5) 0;
    border-bottom: 1px solid var(--color-border);
  }

  .uc-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .code {
    display: inline-flex;
    align-items: center;
    gap: 0.5625rem;
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    font-weight: 700;
  }

  .code i {
    width: 0.4375rem;
    height: 0.4375rem;
    border-radius: var(--radius-pill);
  }

  .yr {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .yr.late {
    color: var(--color-danger);
    font-weight: 700;
  }

  h3 {
    margin: var(--space-3) 0 0;
    font-size: 1.25rem;
    line-height: 1.25;
    letter-spacing: -0.02em;
    font-weight: 750;
  }

  .uc-act {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 1.125rem;
  }

  .sel {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-width: 8.25rem;
    height: var(--button-height);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
    transition: border-color var(--transition-fast);
  }

  .sel:has(select:focus-visible) {
    box-shadow: var(--focus-ring);
  }

  .sel select {
    appearance: none;
    width: 100%;
    height: 100%;
    padding: 0 2.25rem 0 0.875rem;
    border: 0;
    background: none;
    font-size: 0.90625rem;
    font-weight: 700;
    cursor: pointer;
  }

  .sel select:focus-visible {
    box-shadow: none;
  }

  .sel svg {
    position: absolute;
    right: var(--space-3);
    width: 0.9375rem;
    height: 0.9375rem;
    color: var(--color-text-muted);
    pointer-events: none;
  }

  .rm {
    padding: 0;
    border: 0;
    background: none;
    font-size: 0.90625rem;
    font-weight: 600;
    color: var(--color-danger);
  }

  .slider-wrap {
    border-top: 1px solid var(--color-border);
  }

  .empty,
  .no-match {
    padding: var(--space-6) 0;
    border-top: 1px solid var(--color-rule);
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }

  .no-match {
    margin: 0;
  }

  .empty strong {
    color: var(--color-text);
    font-size: var(--text-base);
  }

  .empty p {
    margin: var(--space-2) 0 0;
    line-height: 1.55;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (hover: hover) and (pointer: fine) {
    .rm:hover {
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    .sel:hover {
      border-color: var(--color-border-strong);
    }
  }

  @media (min-width: 960px) {
    .ucs {
      grid-template-columns: 1fr 1fr;
    }

    .uc-c {
      padding: var(--space-6) 2.25rem var(--space-6) 0;
    }

    .uc-c:nth-child(even) {
      padding: var(--space-6) 0 var(--space-6) 2.25rem;
      border-left: 1px solid var(--color-border);
    }

    .uc-c:nth-last-child(-n + 2):nth-child(odd),
    .uc-c:last-child {
      border-bottom: 0;
    }
  }
</style>
