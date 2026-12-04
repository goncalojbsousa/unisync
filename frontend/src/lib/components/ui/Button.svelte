<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    type?: "button" | "submit" | "reset";
    variant?: "primary" | "secondary" | "ghost" | "danger" | "dark";
    size?: "md" | "sm" | "lg";
    disabled?: boolean;
    loading?: boolean;
    fullWidth?: boolean;
    ariaLabel?: string;
    onclick?: () => void;
    children: Snippet;
  }

  let {
    type = "button",
    variant = "primary",
    size = "md",
    disabled = false,
    loading = false,
    fullWidth = false,
    ariaLabel,
    onclick,
    children,
  }: Props = $props();
</script>

<button
  {type}
  class="btn btn-{variant} btn-{size}"
  class:full-width={fullWidth}
  disabled={disabled || loading}
  aria-busy={loading}
  aria-label={ariaLabel}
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
    height: var(--button-height);
    padding: 0 var(--space-4);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-sm);
    font-weight: 600;
    white-space: nowrap;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast),
      transform var(--transition-press);
  }

  .btn :global(svg) {
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
  }

  .btn:active:not(:disabled) {
    transform: var(--press-scale);
  }

  .btn-sm {
    height: var(--button-height-sm);
    padding: 0 var(--space-3);
    font-size: 0.8125rem;
  }

  .btn-lg {
    height: 2.875rem;
    font-size: 0.90625rem;
    font-weight: 700;
  }

  .full-width {
    width: 100%;
  }

  .btn-primary {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
    color: var(--color-primary-text);
    font-weight: 700;
  }

  .btn-dark,
  .btn-secondary {
    background-color: var(--color-text);
    border-color: var(--color-text);
    color: var(--color-on-dark);
    font-weight: 700;
  }

  .btn-danger {
    color: var(--color-danger);
  }

  .btn:disabled {
    background-color: var(--color-disabled-bg);
    border-color: var(--color-disabled-bg);
    color: var(--color-disabled-text);
    cursor: not-allowed;
  }

  @media (hover: hover) and (pointer: fine) {
    .btn-ghost:hover:not(:disabled) {
      background-color: var(--color-bg-subtle);
      border-color: var(--color-border-strong);
    }

    .btn-primary:hover:not(:disabled) {
      background-color: var(--color-primary-hover);
      border-color: var(--color-primary-hover);
    }

    .btn-dark:hover:not(:disabled),
    .btn-secondary:hover:not(:disabled) {
      background-color: var(--color-ink-hover);
      border-color: var(--color-ink-hover);
    }

    .btn-danger:hover:not(:disabled) {
      background-color: var(--color-danger-bg);
      border-color: var(--color-danger-border);
    }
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
