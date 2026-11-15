<script lang="ts">
import SelectInput from "$lib/components/ui/SelectInput.svelte";
import type { DashboardAssessment } from "$lib/dashboard/data";
import type { SelectedUnit } from "$lib/onboarding/catalog";

interface Props {
  assessments: DashboardAssessment[];
  units?: SelectedUnit[];
  selectedWeek: number | null;
  onClearWeek: () => void;
}

let { assessments, units = [], selectedWeek, onClearWeek }: Props = $props();

let unitFilter = $state("all");
let typeFilter = $state("all");

const unitOptions = $derived([
  { value: "all", label: "Todas as UCs" },
  ...Array.from(
    new Set([...units.map((unit) => unit.acronym), ...assessments.map((item) => item.unitAcronym)])
  ).map((acronym) => ({
    value: acronym,
    label: acronym,
  })),
]);

const typeOptions = [
  { value: "all", label: "Todos os tipos" },
  { value: "Teste escrito", label: "Teste escrito" },
  { value: "Teste prático", label: "Teste prático" },
  { value: "Mini-teste", label: "Mini-teste" },
];

const filtered = $derived(
  assessments.filter((item) => {
    if (selectedWeek !== null && item.week !== selectedWeek) return false;
    if (unitFilter !== "all" && item.unitAcronym !== unitFilter) return false;
    if (typeFilter !== "all" && item.type !== typeFilter) return false;
    return true;
  })
);
</script>

<section id="avaliacoes" class="card">
  <h2 class="card-title">Próximas avaliações</h2>

  <div class="filters">
    <SelectInput
      id="filter-unit"
      label="Unidade curricular"
      options={unitOptions}
      bind:value={unitFilter}
    />

    <SelectInput
      id="filter-type"
      label="Tipo de avaliação"
      options={typeOptions}
      bind:value={typeFilter}
    />
  </div>

  <div class="week-heading">
    <span class="week-title">
      {#if selectedWeek !== null}
        Semana {selectedWeek}
      {:else}
        Todas as semanas
      {/if}
    </span>

    <div class="week-right">
      <span class="count-label">
        {filtered.length} {filtered.length === 1 ? "avaliação" : "avaliações"}
      </span>
      {#if selectedWeek !== null}
        <button type="button" class="clear-btn" onclick={onClearWeek}>Limpar semana</button>
      {/if}
    </div>
  </div>

  {#if assessments.length === 0}
    <p class="empty-msg">Ainda não existem avaliações registadas para este semestre.</p>
  {:else if filtered.length === 0}
    <p class="empty-msg">Nenhuma avaliação encontrada para os filtros selecionados.</p>
  {:else}
    <div class="list">
      {#each filtered as item (item.id)}
        <article class="assessment-row">
          <div class="date-box">
            <span class="date-text">{item.day} {item.month}</span>
          </div>

          <div class="assessment-info">
            <strong class="assessment-title">{item.title}</strong>
            <span class="assessment-meta">{item.meta}</span>
          </div>

          <span class="status-badge status-{item.status}">{item.statusLabel}</span>
        </article>
      {/each}
    </div>
  {/if}

  <a class="full-calendar-link" href="#carga">Ver calendário completo →</a>
</section>

<style>
  .card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-text);
  }

  .filters {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .week-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding-top: var(--space-1);
  }

  .week-title {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .week-right {
    display: inline-flex;
    align-items: center;
    gap: var(--space-3);
  }

  .count-label {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .clear-btn {
    border: none;
    background: transparent;
    padding: 0;
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    text-decoration: underline;
  }

  .empty-msg {
    margin: 0;
    padding: var(--space-5);
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    text-align: center;
  }

  .list {
    display: flex;
    flex-direction: column;
  }

  .assessment-row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-4) 0;
    border-bottom: 1px solid var(--color-border);
  }

  .assessment-row:first-child {
    padding-top: var(--space-2);
  }

  .date-box {
    min-width: 4rem;
    padding: 0.65rem 0.6rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-muted);
    text-align: center;
  }

  .date-text {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    white-space: nowrap;
  }

  .assessment-info {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .assessment-title {
    font-size: var(--text-sm);
    color: var(--color-text);
  }

  .assessment-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .status-badge {
    grid-column: 2;
    width: fit-content;
    padding: 0.25rem 0.6rem;
    border-radius: var(--radius-sm);
    font-size: 0.6875rem;
    font-weight: 700;
    white-space: nowrap;
  }

  .status-confirmed {
    background-color: var(--color-info-bg);
    color: var(--color-info-text);
  }

  .status-official {
    background-color: var(--color-surface-muted);
    color: var(--color-text);
  }

  .status-pending {
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
  }

  .status-contested {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
  }

  .full-calendar-link {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    width: fit-content;
  }

  .full-calendar-link:hover {
    text-decoration: underline;
  }

  @media (min-width: 640px) {
    .filters {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .assessment-row {
      grid-template-columns: auto minmax(0, 1fr) auto;
    }

    .status-badge {
      grid-column: auto;
    }
  }
</style>
