<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    open: boolean;
    titleId: string;
    title: string;
    subtitle: string;
    previewLabel: string;
    onClose: () => void;
    onSubmit?: (event: SubmitEvent) => void;
    icon?: Snippet;
    details: Snippet;
    preview: Snippet;
  }

  let {
    open,
    titleId,
    title,
    subtitle,
    previewLabel,
    onClose,
    onSubmit,
    icon,
    details,
    preview,
  }: Props = $props();

  function handleWindowKeydown(event: KeyboardEvent) {
    if (open && event.key === "Escape") {
      onClose();
    }
  }
</script>

<svelte:window onkeydown={handleWindowKeydown} />

{#snippet panes()}
  <div class="details-pane">{@render details()}</div>
  <aside class="preview-pane" aria-label={previewLabel}>{@render preview()}</aside>
{/snippet}

{#if open}
  <div class="backdrop">
    <button
      type="button"
      class="backdrop-dismiss"
      aria-label="Fechar janela"
      onclick={onClose}
    ></button>
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div class="sheet-handle" aria-hidden="true"></div>

      <header class="modal-header">
        <div class="header-left">
          {#if icon}
            <span class="header-icon" aria-hidden="true"> {@render icon()} </span>
          {/if}
          <div>
            <h2 id={titleId} class="modal-title">{title}</h2>
            <p class="modal-subtitle">{subtitle}</p>
          </div>
        </div>

        <button class="close-btn" type="button" onclick={onClose} aria-label="Fechar modal">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </header>

      {#if onSubmit}
        <form class="modal-body" onsubmit={onSubmit} novalidate>{@render panes()}</form>
      {:else}
        <div class="modal-body">{@render panes()}</div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: var(--z-modal);
    background-color: var(--color-backdrop);
    backdrop-filter: blur(3px);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding: 0;
  }

  .backdrop-dismiss {
    position: absolute;
    inset: 0;
    border: 0;
    background: transparent;
    padding: 0;
  }

  .modal {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 56rem;
    max-height: 92vh;
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    box-shadow: var(--shadow-modal);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .sheet-handle {
    width: 2.5rem;
    height: 0.25rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-border-strong);
    margin: var(--space-3) auto 0;
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-4) var(--space-6);
    border-bottom: 1px solid var(--color-border);
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .header-icon {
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

  .header-icon :global(svg) {
    width: 1.25rem;
    height: 1.25rem;
  }

  .modal-title {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--color-text);
  }

  .modal-subtitle {
    margin: 0.15rem 0 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .close-btn {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    background: transparent;
    color: var(--color-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .close-btn:hover {
    background-color: var(--color-surface-muted);
    color: var(--color-text);
  }

  .close-btn svg {
    width: 1.15rem;
    height: 1.15rem;
  }

  .modal-body {
    --control-height: 2.25rem;
    display: grid;
    grid-template-columns: 1fr;
    overflow-y: auto;
  }

  .details-pane {
    padding: var(--space-5) var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-width: 0;
  }

  .details-pane :global(.select) {
    font-size: 0.8125rem;
  }

  .details-pane :global(.label) {
    font-size: var(--text-xs);
  }

  .preview-pane {
    background-color: var(--color-bg-subtle);
    border-top: 1px solid var(--color-border);
    padding: var(--space-5) var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-width: 0;
  }

  /* Estilos dos formulários que vivem dentro desta janela */
  .modal-body :global(.pane-kicker) {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .modal-body :global(.native-field) {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }

  .modal-body :global(.field-label) {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .modal-body :global(.native-input) {
    width: 100%;
    height: var(--control-height);
    padding: 0 var(--space-3);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: 0.8125rem;
    transition: border-color var(--transition-fast);
  }

  .modal-body :global(.native-input::placeholder) {
    color: var(--color-text-muted);
  }

  .modal-body :global(.native-input:focus) {
    outline: none;
    border-color: var(--color-border-focus);
  }

  /* Campo numérico com unidade à direita (ex.: "30 %") */
  .modal-body :global(.suffix-input-wrap) {
    position: relative;
    display: flex;
    align-items: center;
  }

  .modal-body :global(.suffix-input-wrap .native-input) {
    padding-right: 2rem;
    appearance: textfield;
  }

  .modal-body :global(.suffix-input-wrap .native-input::-webkit-outer-spin-button),
  .modal-body :global(.suffix-input-wrap .native-input::-webkit-inner-spin-button) {
    -webkit-appearance: none;
    margin: 0;
  }

  .modal-body :global(.input-suffix) {
    position: absolute;
    right: var(--space-3);
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text-muted);
    pointer-events: none;
  }

  .modal-body :global(.form-error) {
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    background-color: var(--color-danger-bg);
    border: 1px solid var(--color-danger-border);
    color: var(--color-danger);
    font-size: var(--text-xs);
    font-weight: 600;
  }

  .modal-body :global(.modal-actions) {
    margin-top: auto;
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
  }

  /* Botão principal a ocupar o espaço livre */
  .modal-body :global(.modal-actions.wide) {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--space-3);
  }

  @media (min-width: 820px) {
    .backdrop {
      align-items: center;
      padding: var(--space-4);
    }

    .modal {
      border-radius: var(--radius-lg);
    }

    .sheet-handle {
      display: none;
    }

    .modal-body {
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
      overflow: hidden;
    }

    .preview-pane {
      border-top: none;
      border-left: 1px solid var(--color-border);
    }
  }
</style>
