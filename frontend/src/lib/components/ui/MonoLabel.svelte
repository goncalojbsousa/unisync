<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    tone?: "muted" | "ink" | "mid" | "heavy" | "calm" | "blue";
    dot?: boolean;
    as?: "span" | "p" | "h2" | "h3" | "dt";
    children: Snippet;
  }

  let { tone = "muted", dot = false, as = "span", children }: Props = $props();
</script>

<svelte:element this={as} class="mono-label tone-{tone}">
  {#if dot}
    <i aria-hidden="true"></i>
  {/if}
  {@render children()}
</svelte:element>

<style>
  .mono-label {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 0.4375rem;
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 500;
    letter-spacing: var(--tracking-label);
    text-transform: uppercase;
    line-height: 1.4;
  }

  i {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: var(--radius-pill);
    background-color: var(--dot, currentColor);
    flex-shrink: 0;
  }

  .tone-muted {
    color: var(--color-text-muted);
  }

  .tone-ink {
    color: var(--color-text);
    font-weight: 700;
  }

  .tone-mid {
    color: var(--color-load-medium-text);
    font-weight: 700;
    --dot: var(--color-load-medium);
  }

  .tone-heavy {
    color: var(--color-load-high-text);
    --dot: var(--color-load-high);
  }

  .tone-calm {
    color: var(--color-load-low-text);
    --dot: var(--color-load-low);
  }

  .tone-blue {
    color: var(--color-info-text);
    --dot: var(--color-info-dot);
  }
</style>
