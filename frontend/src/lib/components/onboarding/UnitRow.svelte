<script lang="ts">
  import type { Snippet } from "svelte";
  import type { SelectedUnit } from "$lib/onboarding/catalog";

  interface Props {
    unit: SelectedUnit;
    /** Conteúdo à direita: a turma ou os botões para a mudar. */
    children: Snippet;
  }

  let { unit, children }: Props = $props();
</script>

<div class="unit-card">
  <div class="unit-main">
    <span class="unit-acronym-badge">{unit.acronym}</span>
    <div class="unit-details">
      <strong class="unit-name">{unit.name}</strong>
      <div class="unit-meta-row">
        <span class="unit-meta">{unit.curricularYear}.º ano</span>
        {#if unit.isRetake}
          <span class="retake-pill">Em atraso</span>
        {/if}
      </div>
    </div>
  </div>

  {@render children()}
</div>

<style>
  .unit-card {
    padding: 0.65rem 0.9rem;
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .unit-main {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-width: 0;
  }

  .unit-acronym-badge {
    min-width: 3rem;
    padding: 0.35rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-hero-bg);
    color: var(--color-primary);
    font-size: var(--text-2xs);
    font-weight: 800;
    text-align: center;
    flex-shrink: 0;
  }

  .unit-details {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .unit-name {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .unit-meta-row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .unit-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .retake-pill {
    width: fit-content;
    padding: 0.12rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  @media (min-width: 640px) {
    .unit-card {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }
</style>
