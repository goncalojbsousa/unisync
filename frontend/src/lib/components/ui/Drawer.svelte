<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    open: boolean;
    kicker: string;
    ariaLabel: string;
    closeAriaLabel?: string;
    width?: "sm" | "md";
    subtleHeader?: boolean;
    onClose: () => void;
    header: Snippet;
    children: Snippet;
    footer?: Snippet;
  }

  let {
    open,
    kicker,
    ariaLabel,
    closeAriaLabel = "Fechar painel",
    width = "sm",
    subtleHeader = false,
    onClose,
    header,
    children,
    footer,
  }: Props = $props();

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
    class="drawer-backdrop"
    aria-label={closeAriaLabel}
    onclick={onClose}
  ></button>

  <div class="drawer drawer-{width}" role="dialog" aria-modal="true" aria-label={ariaLabel}>
    <header class="drawer-header" class:subtle={subtleHeader}>
      <div class="header-top">
        <span class="header-kicker">{kicker}</span>
        <button type="button" class="close-btn" aria-label="Fechar" onclick={onClose}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M4 4L12 12M12 4L4 12"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>

      {@render header()}
    </header>

    <div class="drawer-body">
      {@render children()}
    </div>

    {#if footer}
      <footer class="drawer-footer">
        {@render footer()}
      </footer>
    {/if}
  </div>
{/if}

<style>
  .drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: var(--z-backdrop);
    border: none;
    background-color: var(--color-backdrop);
    backdrop-filter: blur(2px);
    padding: 0;
  }

  .drawer {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    height: 100vh;
    height: 100dvh;
    width: min(25rem, 100vw);
    z-index: var(--z-drawer);
    background-color: var(--color-surface);
    border-left: 1px solid var(--color-border);
    box-shadow: var(--shadow-modal);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .drawer-md {
    width: min(29rem, 100vw);
  }

  .drawer-header {
    padding: var(--space-5);
    border-bottom: 1px solid var(--color-border-subtle);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .drawer-header.subtle {
    background-color: var(--color-bg-subtle);
    border-bottom-color: var(--color-border);
  }

  .header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .header-kicker {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .close-btn {
    width: 1.9rem;
    height: 1.9rem;
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast);
  }

  .close-btn:hover {
    background-color: var(--color-surface-card);
    border-color: var(--color-border-strong);
    color: var(--color-text);
  }

  .close-btn svg {
    width: 0.85rem;
    height: 0.85rem;
  }

  .drawer-body {
    flex: 1;
    padding: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    overflow-y: auto;
  }

  .drawer-footer {
    padding: var(--space-4) var(--space-5);
    border-top: 1px solid var(--color-border-hairline);
    background-color: var(--color-surface);
  }
</style>
