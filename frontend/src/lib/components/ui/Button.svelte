<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "ghost";
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  onclick?: () => void;
  children: Snippet;
}

let {
  type = "button",
  variant = "primary",
  disabled = false,
  loading = false,
  fullWidth = false,
  onclick,
  children,
}: Props = $props();
</script>

<button
  {type}
  class="btn btn-{variant}"
  class:full-width={fullWidth}
  disabled={disabled || loading}
  aria-busy={loading}
  {onclick}
>
  {#if loading}
    <span class="spinner" aria-hidden="true"></span>
  {/if}
  {@render children()}
</button>

<style>
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    min-height: 3rem;
    padding: 0 var(--space-5);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    font-weight: 700;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast),
      opacity var(--transition-fast);
  }

  .full-width {
    width: 100%;
  }

  .btn-primary {
    background-color: var(--color-primary);
    color: var(--color-primary-text);
    border: 1.5px solid var(--color-primary-border);
  }

  .btn-primary:hover:not(:disabled) {
    background-color: var(--color-primary-hover);
  }

  .btn-primary:active:not(:disabled) {
    background-color: var(--color-primary-active);
  }

  .btn-primary:disabled {
    background-color: var(--color-disabled-bg);
    color: var(--color-disabled-text);
    border-color: transparent;
    cursor: not-allowed;
  }

  .btn-ghost {
    background-color: transparent;
    color: var(--color-text);
    border: 1px solid var(--color-border);
  }

  .btn-ghost:hover:not(:disabled) {
    background-color: var(--color-bg-subtle);
    border-color: var(--color-border-strong);
  }

  .spinner {
    width: 1rem;
    height: 1rem;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: spin 0.65s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
