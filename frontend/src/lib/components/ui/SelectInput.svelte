<script lang="ts">
export interface SelectOption {
  value: string;
  label: string;
}

interface Props {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  helper?: string;
  error?: string | null;
  required?: boolean;
}

let {
  id,
  label,
  value = $bindable(""),
  options,
  helper,
  error = null,
  required = false,
}: Props = $props();

const hintId = $derived(`${id}-hint`);
</script>

<div class="field">
  <label class="label" for={id}>
    {label}
    {#if required}
      <span class="required" aria-hidden="true">*</span>
    {/if}
  </label>

  <div class="select-wrapper">
    <select
      {id}
      {required}
      class="select"
      class:has-error={Boolean(error)}
      aria-invalid={Boolean(error)}
      aria-describedby={error || helper ? hintId : undefined}
      bind:value
    >
      {#each options as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </select>

    <svg
      class="chevron"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </div>

  {#if error}
    <p id={hintId} class="message error" role="alert">{error}</p>
  {:else if helper}
    <p id={hintId} class="message helper">{helper}</p>
  {/if}
</div>

<style>
  .field {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .label {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .required {
    margin-left: 0.125rem;
  }

  .select-wrapper {
    position: relative;
  }

  .select {
    width: 100%;
    height: var(--control-height);
    padding: 0 2.5rem 0 0.875rem;
    appearance: none;
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    color: var(--color-text);
    outline: none;
    cursor: pointer;
    transition: border-color var(--transition-fast);
  }

  .select:focus {
    border-color: var(--color-border-focus);
  }

  .select.has-error {
    border-color: var(--color-danger-border);
  }

  .chevron {
    position: absolute;
    right: 0.875rem;
    top: 50%;
    transform: translateY(-50%);
    width: 1rem;
    height: 1rem;
    color: var(--color-text-secondary);
    pointer-events: none;
  }

  .message {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.4;
  }

  .helper {
    color: var(--color-text-muted);
  }

  .error {
    color: var(--color-danger);
    font-weight: 500;
  }
</style>
