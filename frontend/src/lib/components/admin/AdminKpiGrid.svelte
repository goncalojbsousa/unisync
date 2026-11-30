<script lang="ts">
  export interface AdminKpiItem {
    label: string;
    value: number;
    helper: string;
    tone?: "default" | "success" | "warning" | "danger";
  }

  interface Props {
    items: AdminKpiItem[];
    ariaLabel: string;
  }

  let { items, ariaLabel }: Props = $props();
</script>

<section class="kpi-grid" aria-label={ariaLabel}>
  {#each items as item (item.label)}
    <article class="kpi-card tone-{item.tone ?? "default"}">
      <span class="kpi-label">{item.label}</span>
      <strong class="kpi-value">{item.value}</strong>
      <span class="kpi-helper">{item.helper}</span>
    </article>
  {/each}
</section>

<style>
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-3);
  }

  .kpi-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-4);
    box-shadow: var(--shadow-tactile-xs);
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .kpi-card.tone-danger {
    border-color: var(--color-critical-card-border);
    background-color: var(--color-danger-bg);
  }

  .kpi-label {
    font-size: var(--text-eyebrow);
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--color-text-muted);
  }

  .kpi-value {
    font-size: var(--text-xl);
    font-weight: 800;
    line-height: 1.15;
    color: var(--color-text);
  }

  .kpi-card.tone-success .kpi-value {
    color: var(--color-success);
  }

  .kpi-card.tone-warning .kpi-value {
    color: var(--color-warning);
  }

  .kpi-card.tone-danger .kpi-value {
    color: var(--color-load-high-text);
  }

  .kpi-helper {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  @media (min-width: 960px) {
    .kpi-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--space-4);
    }
  }
</style>
