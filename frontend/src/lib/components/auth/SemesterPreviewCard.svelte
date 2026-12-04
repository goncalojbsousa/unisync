<script lang="ts">
  import { SEMESTER_PREVIEW_WEEKS } from "$lib/auth/constants";
</script>

<section
  class="preview-card"
  aria-label="Exemplo de distribuição de avaliações ao longo de 15 semanas"
>
  <div class="preview-header">
    <h2 class="preview-title">Uma visão partilhada</h2>
    <span class="preview-meta">15 SEMANAS</span>
  </div>

  <div class="weeks-grid">
    {#each SEMESTER_PREVIEW_WEEKS as item (item.week)}
      <div class="week-cell load-{item.level}">
        <span class="week-label">Sem. {item.week}</span>
        <strong class="week-count">{item.count}</strong>
        <span class="week-unit">aval.</span>
      </div>
    {/each}
  </div>

  <p class="preview-footer">Identifica semanas exigentes antes de lá chegares.</p>
</section>

<style>
  .preview-card {
    background-color: var(--color-hero-card);
    border-radius: var(--radius-lg);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .preview-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-4);
  }

  .preview-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-hero-text);
  }

  .preview-meta {
    font-size: var(--text-xs);
    font-weight: 600;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-hero-muted);
  }

  .weeks-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.625rem;
  }

  .week-cell {
    border-radius: var(--radius-md);
    padding: 0.75rem 0.5rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.2rem;
    border: 1.5px solid transparent;
  }

  .week-label,
  .week-unit {
    font-size: var(--text-2xs);
    font-weight: 500;
    line-height: 1.2;
  }

  .week-count {
    font-size: 1.375rem;
    font-weight: 700;
    line-height: 1.15;
  }

  .load-low {
    background-color: var(--color-load-low-bg);
    color: var(--color-load-low-text);
  }

  .load-medium {
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
  }

  .load-high {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
    border-color: var(--color-load-high-border);
  }

  .preview-footer {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-hero-muted);
  }
</style>
