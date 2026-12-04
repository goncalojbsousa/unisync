<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    open: boolean;
    kicker?: string;
    title: string;
    titleId: string;
    maxWidth?: string;
    onClose: () => void;
    children: Snippet;
  }

  let { open, kicker, title, titleId, maxWidth = "30rem", onClose, children }: Props = $props();

  function handleKeydown(event: KeyboardEvent) {
    if (open && event.key === "Escape") {
      onClose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <button
    type="button"
    class="modal-backdrop"
    aria-label={`Fechar ${title.toLowerCase()}`}
    onclick={onClose}
  ></button>

  <div
    class="modal-card"
    style={`width: min(${maxWidth}, calc(100vw - 2rem));`}
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
  >
    <header class="modal-header">
      <div>
        {#if kicker}
          <span class="kicker">{kicker}</span>
        {/if}
        <h2 id={titleId} class="modal-title">{title}</h2>
      </div>
      <button type="button" class="close-btn" aria-label="Fechar" onclick={onClose}>×</button>
    </header>

    <div class="modal-body">
      {@render children()}
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: var(--z-backdrop);
    border: none;
    background-color: var(--color-backdrop);
    backdrop-filter: blur(2px);
    padding: 0;
  }

  .modal-card {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: var(--z-modal);
    max-height: calc(100vh - 2rem);
    overflow-y: auto;
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-modal);
    display: flex;
    flex-direction: column;
  }

  .modal-header {
    padding: var(--space-5) var(--space-5) var(--space-3);
    border-bottom: 1px solid var(--color-border-subtle);
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .kicker {
    font-size: var(--text-eyebrow);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .modal-title {
    margin: 0.15rem 0 0;
    font-size: var(--text-lg);
    font-weight: 800;
    color: var(--color-text);
  }

  .close-btn {
    width: 2rem;
    height: 2rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background-color: var(--color-surface);
    color: var(--color-text-secondary);
    font-size: 1.15rem;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .close-btn:hover {
    background-color: var(--color-surface-card);
    color: var(--color-text);
  }

  .modal-body {
    padding: var(--space-5);
  }
</style>
