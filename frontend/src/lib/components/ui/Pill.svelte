<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    tone?: "calm" | "mid" | "heavy" | "grey" | "blue";
    dot?: boolean;
    children: Snippet;
  }

  let { tone = "grey", dot = true, children }: Props = $props();
</script>

<span class="pill pill-{tone}">
  {#if dot}
    <i aria-hidden="true"></i>
  {/if}
  {@render children()}
</span>

<style>
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    height: 1.5rem;
    padding: 0 0.625rem;
    border-radius: var(--radius-pill);
    font-size: var(--text-xs);
    font-weight: 650;
    white-space: nowrap;
  }

  i {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: var(--radius-pill);
    background-color: currentColor;
  }

  .pill-calm {
    background-color: var(--color-load-low-bg);
    color: var(--color-load-low-text);
  }

  .pill-mid {
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
  }

  .pill-heavy {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
  }

  .pill-grey {
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
  }

  .pill-blue {
    background-color: var(--color-info-bg);
    color: var(--color-info-text);
  }
</style>
