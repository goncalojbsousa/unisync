<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    type?: "button" | "submit" | "reset";
    variant?: "primary" | "secondary" | "ghost" | "danger";
    size?: "md" | "sm";
    disabled?: boolean;
    loading?: boolean;
    fullWidth?: boolean;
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
    min-height: var(--control-height);
    padding: 0 var(--space-5);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    font-weight: 700;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast),
      box-shadow var(--transition-fast);
  }

  .btn-sm {
    min-height: 2.25rem;
    padding: 0 var(--space-4);
    font-size: var(--text-xs);
  }

  .full-width {
    width: 100%;
  }

  .btn-primary {
    background-color: var(--color-primary);
    color: var(--color-primary-text);
    border: 1px solid transparent;
    box-shadow: var(--shadow-tactile-cta);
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
    box-shadow: none;
    cursor: not-allowed;
  }

  .btn-secondary {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    border: 1px solid transparent;
    box-shadow: var(--shadow-tactile-xs);
  }

  .btn-secondary:hover:not(:disabled) {
    background-color: var(--color-hero-card);
  }

  .btn-ghost {
    background-color: var(--color-surface);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    box-shadow: var(--shadow-tactile-xs);
  }

  .btn-ghost:hover:not(:disabled) {
    background-color: var(--color-surface-card);
    border-color: var(--color-border-strong);
  }

  .btn-danger {
    background-color: var(--color-surface);
    color: var(--color-danger);
    border: 1px solid var(--color-border);
    box-shadow: var(--shadow-tactile-xs);
  }

  .btn-danger:hover:not(:disabled) {
    background-color: var(--color-danger-bg);
    border-color: var(--color-danger-border);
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
