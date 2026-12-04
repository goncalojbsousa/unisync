<script lang="ts">
  import Button from "$lib/components/ui/Button.svelte";

  interface Props {
    loading?: boolean;
    error?: string | null;
    loadingLabel?: string;
    onRetry?: () => void;
  }

  let {
    loading = false,
    error = null,
    loadingLabel = "A carregar dados...",
    onRetry,
  }: Props = $props();
</script>

{#if loading}
  <div class="state" role="status" aria-live="polite">
    <span class="spinner" aria-hidden="true"></span>
    <span>{loadingLabel}</span>
  </div>
{:else if error}
  <div class="state state-error" role="alert">
    <p class="error-text">{error}</p>
    {#if onRetry}
      <Button variant="ghost" size="sm" onclick={onRetry}>Tentar novamente</Button>
    {/if}
  </div>
{/if}

<style>
  .state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-3);
    padding: var(--space-12) var(--space-6);
    text-align: center;
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }

  .state-error {
    color: var(--color-danger);
  }

  .error-text {
    margin: 0;
    font-weight: 600;
  }

  .spinner {
    width: 1.5rem;
    height: 1.5rem;
    border-radius: var(--radius-pill);
    border: 2px solid var(--color-border);
    border-top-color: var(--color-primary);
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
