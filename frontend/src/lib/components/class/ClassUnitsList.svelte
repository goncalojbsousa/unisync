<script lang="ts">
  import type { ClassUnitSummary } from "$lib/class/service";
  import ListSlider from "$lib/components/ui/ListSlider.svelte";
  import { getUcColors } from "$lib/dashboard/timeline";

  interface Props {
    units: ClassUnitSummary[];
    onSelectPendingUnit?: (unitAcronym: string) => void;
  }

  let { units, onSelectPendingUnit }: Props = $props();

  const PAGE_SIZE = 6;
  let currentPage = $state(1);

  const safePage = $derived(
    Math.min(Math.max(1, currentPage), Math.max(1, Math.ceil(units.length / PAGE_SIZE)))
  );
  const startIndex = $derived((safePage - 1) * PAGE_SIZE);
  const visibleUnits = $derived(units.slice(startIndex, startIndex + PAGE_SIZE));
</script>

<section class="block" aria-label="Unidades curriculares da turma">
  <div class="blk-h">
    <h2>UCs da turma</h2>
    <span class="total num">{units.length} {units.length === 1 ? "UC" : "UCs"}</span>
  </div>

  {#if units.length === 0}
    <p class="empty">Ainda não existem unidades curriculares associadas a esta turma.</p>
  {:else}
    <ul class="rows">
      {#each visibleUnits as unit, offset (unit.acronym)}
        {@const color = getUcColors(startIndex + offset).color}
        <li class="row">
          <span class="code">
            <i style={`background-color: ${color};`} aria-hidden="true"></i>
            {unit.acronym}
          </span>
          <span class="name">{unit.name}</span>
          <span class="count num">{unit.assessmentsCount} aval.</span>
          {#if unit.pendingCount > 0 && onSelectPendingUnit}
            <button
              type="button"
              class="status pending is-action"
              onclick={() => onSelectPendingUnit(unit.acronym)}
            >
              <i aria-hidden="true"></i>
              <span>{unit.pendingCount} por confirmar</span>
            </button>
          {:else}
            <span class="status" class:pending={unit.pendingCount > 0}>
              {#if unit.pendingCount > 0}
                <i aria-hidden="true"></i>
                {unit.pendingCount} por confirmar
              {:else}
                Em dia
              {/if}
            </span>
          {/if}
        </li>
      {/each}
    </ul>

    <ListSlider
      totalItems={units.length}
      pageSize={PAGE_SIZE}
      bind:currentPage
      label="Navegação das UCs da turma"
    />
  {/if}
</section>

<style>
  .block {
    display: flex;
    flex-direction: column;
  }

  .blk-h {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-4);
    padding-bottom: var(--space-3);
    border-bottom: 1px solid var(--color-rule);
  }

  h2 {
    margin: 0;
    font-size: 1.0625rem;
    font-weight: 750;
    letter-spacing: -0.015em;
  }

  .total {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .empty {
    margin: var(--space-4) 0 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .row {
    display: grid;
    grid-template-columns: 4.75rem minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--space-2) var(--space-4);
    padding: 0.875rem 0;
    border-bottom: 1px solid var(--color-border-subtle);
  }

  .code {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .code i {
    width: 0.4375rem;
    height: 0.4375rem;
    border-radius: var(--radius-pill);
    flex-shrink: 0;
  }

  .name {
    font-size: 0.90625rem;
    font-weight: 600;
    color: var(--color-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .count {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .status {
    display: none;
    align-items: center;
    justify-content: flex-end;
    gap: 0.4rem;
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .status.pending {
    color: var(--color-info-text);
  }

  .status.pending i {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-info-dot);
  }

  .status.is-action {
    border: 0;
    background: transparent;
    padding: 0.2rem 0.45rem;
    margin-right: -0.45rem;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: background-color var(--transition-fast);
  }

  @media (hover: hover) and (pointer: fine) {
    .status.is-action:hover {
      background-color: var(--color-tint-blue-bg);
    }

    .status.is-action:hover span {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  }

  @media (min-width: 720px) {
    .row {
      grid-template-columns: 5rem minmax(0, 1fr) 5rem 7.5rem;
    }

    .status {
      display: inline-flex;
    }
  }
</style>
