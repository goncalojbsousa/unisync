<script lang="ts">
  import { ASSESSMENT_TYPES } from "$lib/dashboard/data";

  interface Props {
    scope: "mine" | "class";
    typeFilter: string;
    ucFilter: "all" | "week" | "arrears";
  }

  let { scope = $bindable(), typeFilter = $bindable(), ucFilter = $bindable() }: Props = $props();
</script>

<div class="timeline-toolbar">
  <div class="toolbar-left">
    <h2 class="toolbar-title">Timeline do semestre</h2>

    <div class="segmented" role="group" aria-label="Âmbito de carga">
      <button
        type="button"
        class="seg-btn"
        class:is-active={scope === "mine"}
        onclick={() => {
          scope = "mine";
        }}
      >
        A minha carga
      </button>
      <button
        type="button"
        class="seg-btn"
        class:is-active={scope === "class"}
        onclick={() => {
          scope = "class";
        }}
      >
        Turma
      </button>
    </div>
  </div>

  <div class="toolbar-controls">
    <label class="filter-chip" for="timeline-filter-type">
      <span class="filter-chip-label">Tipo</span>
      <select id="timeline-filter-type" class="clean-select" bind:value={typeFilter}>
        <option value="all">Todos</option>
        {#each ASSESSMENT_TYPES as type}
          <option value={type}>{type}</option>
        {/each}
      </select>
      <svg
        class="filter-chevron"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        aria-hidden="true"
      >
        <polyline points="6 9 12 15 18 9" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </label>

    <label class="filter-chip" for="timeline-filter-uc">
      <span class="filter-chip-label">UCs</span>
      <select id="timeline-filter-uc" class="clean-select" bind:value={ucFilter}>
        <option value="all">Todas</option>
        <option value="week">Com aval. na semana</option>
        <option value="arrears">Em atraso</option>
      </select>
      <svg
        class="filter-chevron"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        aria-hidden="true"
      >
        <polyline points="6 9 12 15 18 9" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </label>
  </div>
</div>

<style>
  .timeline-toolbar {
    padding: 0.9rem 1.25rem;
    background-color: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .toolbar-left {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .toolbar-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 800;
    letter-spacing: -0.015em;
    color: var(--color-text);
  }

  .segmented {
    display: inline-flex;
    align-items: center;
    height: 1.75rem;
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 2px;
    gap: 2px;
  }

  .seg-btn {
    height: 100%;
    padding: 0 0.5625rem;
    font-size: 0.7rem;
    font-weight: 600;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: var(--color-text-secondary);
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .seg-btn.is-active {
    background-color: var(--color-text);
    color: var(--color-surface);
  }

  .toolbar-controls {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    flex-wrap: wrap;
  }

  .filter-chip {
    display: inline-flex;
    align-items: center;
    height: 1.75rem;
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 0 0.5rem 0 0.5625rem;
    gap: 0.3125rem;
    position: relative;
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .filter-chip:hover,
  .filter-chip:focus-within {
    background-color: var(--color-surface);
    border-color: var(--color-border-strong);
  }

  .filter-chip-label {
    font-size: var(--text-2xs);
    font-weight: 500;
    color: var(--color-text-muted);
    user-select: none;
    white-space: nowrap;
  }

  .clean-select {
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
    border: none;
    background: transparent;
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--color-text);
    padding: 0 0.875rem 0 0;
    cursor: pointer;
    outline: none;
    height: 100%;
  }

  .filter-chevron {
    position: absolute;
    right: 0.4375rem;
    width: 0.625rem;
    height: 0.625rem;
    color: var(--color-text-muted);
    pointer-events: none;
  }
</style>
