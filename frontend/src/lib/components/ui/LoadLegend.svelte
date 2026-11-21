<script lang="ts">
  interface Props {
    footnote?: string;
  }

  let {
    footnote = "N.º de avaliações por semana, independentemente do peso ou da confirmação.",
  }: Props = $props();
</script>

<div class="legend-row">
  <span class="legend-item">
    <span class="swatch swatch-low" aria-hidden="true"></span>
    Calma · 0–1
  </span>
  <span class="legend-item">
    <span class="swatch swatch-medium" aria-hidden="true"></span>
    Moderada · 2–3
  </span>
  <span class="legend-item">
    <span class="swatch swatch-high" aria-hidden="true"></span>
    Sobrecarregada · ≥4
  </span>
</div>

{#if footnote}
  <p class="footnote">{footnote}</p>
{/if}

<style>
  .legend-row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    font-size: 0.6875rem;
    color: var(--color-text-muted);
  }

  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  .swatch {
    width: 0.625rem;
    height: 0.625rem;
    border-radius: 0.15rem;
    border: 1.5px solid transparent;
  }

  .swatch-low {
    background-color: var(--color-tint-green-bg);
    border-color: var(--color-tint-green-text);
  }

  .swatch-medium {
    background-color: var(--color-load-medium-bg);
    border-color: var(--color-load-medium-text);
  }

  .swatch-high {
    background-color: var(--color-load-high-bg);
    border-color: var(--color-load-high-border);
  }

  .footnote {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }
</style>
