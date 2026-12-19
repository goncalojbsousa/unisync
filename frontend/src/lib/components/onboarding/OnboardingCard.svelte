<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    title: string;
    meta: string;
    /** Contagem ao lado do título, por exemplo "5 UCs · 30 ECTS". */
    count?: string;
    icon: Snippet;
    headerAction?: Snippet;
    children: Snippet;
    footer: Snippet;
  }

  let { title, meta, count, icon, headerAction, children, footer }: Props = $props();
</script>

<section class="card">
  <div class="card-head-row">
    <div class="card-header">
      <span class="card-icon" aria-hidden="true">{@render icon()}</span>
      <div>
        <div class="title-with-count">
          <h2 class="card-title">{title}</h2>
          {#if count}
            <span class="count-pill">{count}</span>
          {/if}
        </div>
        <p class="card-meta">{meta}</p>
      </div>
    </div>
    {@render headerAction?.()}
  </div>

  {@render children()}

  <div class="card-footer">{@render footer()}</div>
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

  .card-head-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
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

  .card-icon :global(svg) {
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
  }
</style>
