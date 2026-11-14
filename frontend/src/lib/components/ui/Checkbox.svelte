<script lang="ts">
interface Props {
  id: string;
  label: string;
  checked: boolean;
  helper?: string;
  required?: boolean;
}

let { id, label, checked = $bindable(false), helper, required = false }: Props = $props();
</script>

<div class="checkbox-field">
  <label class="checkbox-label" for={id}>
    <input {id} type="checkbox" class="checkbox-input" {required} bind:checked />
    <span class="checkbox-box" aria-hidden="true">
      {#if checked}
        <svg viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M2.5 6.25L5 8.75L9.5 3.75"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      {/if}
    </span>
    <span class="checkbox-text">
      {label}
      {#if required}
        <span aria-hidden="true">*</span>
      {/if}
    </span>
  </label>

  {#if helper}
    <p class="helper">{helper}</p>
  {/if}
</div>

<style>
  .checkbox-field {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .checkbox-label {
    display: inline-flex;
    align-items: flex-start;
    gap: var(--space-2);
    cursor: pointer;
    user-select: none;
  }

  .checkbox-input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
    margin: 0;
  }

  .checkbox-box {
    flex-shrink: 0;
    margin-top: 0.1rem;
    width: 1.125rem;
    height: 1.125rem;
    border-radius: 0.25rem;
    border: 1.5px solid var(--color-border-strong);
    background-color: var(--color-surface);
    color: var(--color-hero-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .checkbox-box svg {
    width: 0.75rem;
    height: 0.75rem;
  }

  .checkbox-input:checked + .checkbox-box {
    background-color: var(--color-text);
    border-color: var(--color-text);
  }

  .checkbox-input:focus-visible + .checkbox-box {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  .checkbox-text {
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.45;
  }

  .helper {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }
</style>
