<script lang="ts">
  import Button from "$lib/components/ui/Button.svelte";
  import type { SelectedUnit } from "$lib/onboarding/catalog";

  interface Props {
    units: SelectedUnit[];
    retakeCount: number;
    isFinishing: boolean;
    onBack: () => void;
    onFinish: () => void;
  }

  let { units, retakeCount, isFinishing, onBack, onFinish }: Props = $props();
</script>

<section class="card">
  <div class="card-header">
    <span class="card-icon" aria-hidden="true">
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M5.5 10.5L8.5 13.5L14.5 6.8"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </span>
    <div>
      <div class="title-with-count">
        <h2 class="card-title">Resumo das tuas UCs</h2>
        <span class="count-pill">
          {units.length} {units.length === 1 ? "UC" : "UCs"}
          {#if retakeCount > 0}
            · {retakeCount} em atraso
          {/if}
        </span>
      </div>
      <p class="card-meta">
        Todas as UCs selecionadas ficam incluídas no teu calendário colaborativo.
      </p>
    </div>
  </div>

  <div class="units-list">
    {#each units as unit (unit.unitId)}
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
        <span class="summary-class-pill">{unit.className}</span>
      </div>
    {/each}
  </div>

  <div class="card-footer">
    <Button variant="ghost" onclick={onBack}>Voltar</Button>
    <Button loading={isFinishing} onclick={onFinish}>
      <span>Entrar no UniSync</span>
      <span aria-hidden="true">→</span>
    </Button>
  </div>
</section>

<style>
  .card {
    background-color: var(--color-surface);
    border: 0;
    border-top: 1px solid var(--color-rule);
    border-radius: 0;
    padding: var(--space-5) 0 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .card-icon {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-md);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .card-icon svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .title-with-count {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .card-title {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 700;
    color: var(--color-text);
  }

  .count-pill {
    padding: 0.15rem 0.55rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .card-meta {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .units-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    max-height: min(21rem, 42vh);
    overflow-y: auto;
    padding-right: 0.2rem;
  }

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

  .summary-class-pill {
    padding: 0.3rem 0.7rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    width: fit-content;
    flex-shrink: 0;
  }

  .card-footer {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding-top: var(--space-5);
    border-top: 1px solid var(--color-border);
  }

  @media (min-width: 640px) {
    .card-footer {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }

    .unit-card {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }
</style>
