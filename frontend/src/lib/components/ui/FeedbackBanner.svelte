<script lang="ts">
  interface Props {
    tone?: "error" | "success" | "info";
    message: string;
    onDismiss?: () => void;
  }

  let { tone = "info", message, onDismiss }: Props = $props();
</script>

<div class="banner banner-{tone}" role={tone === "error" ? "alert" : "status"}>
  <span class="banner-text">{message}</span>
  {#if onDismiss}
    <button type="button" class="banner-close" aria-label="Fechar aviso" onclick={onDismiss}>
      ×
    </button>
  {/if}
</div>

<style>
  .banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    font-weight: 600;
  }

  .banner-error {
    border: 1px solid var(--color-danger-border);
    background-color: var(--color-danger-bg);
    color: var(--color-danger);
  }

  .banner-success {
    border: 1px solid var(--color-border);
    background-color: var(--color-success-bg);
    color: var(--color-success);
  }

  .banner-info {
    border: 1px solid var(--color-primary-border);
    background-color: var(--color-primary-soft);
    color: var(--color-primary-ink);
  }

  .banner-text {
    min-width: 0;
  }

  .banner-close {
    border: none;
    background: none;
    color: inherit;
    font-size: var(--text-base);
    line-height: 1;
    padding: 0 var(--space-1);
    opacity: 0.75;
    flex-shrink: 0;
  }

  .banner-close:hover {
    opacity: 1;
  }
</style>
