<script lang="ts">
  interface Props {
    id: string;
    label: string;
    type?: "text" | "email" | "password";
    value: string;
    placeholder?: string;
    helper?: string;
    success?: string | null;
    error?: string | null;
    required?: boolean;
    autocomplete?: string;
    onblur?: () => void;
  }

  let {
    id,
    label,
    type = "text",
    value = $bindable(""),
    placeholder = "",
    helper,
    success = null,
    error = null,
    required = false,
    autocomplete,
    onblur,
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

  <input
    {id}
    {type}
    {placeholder}
    {required}
    autocomplete={autocomplete as AutoFill | undefined}
    class="input"
    class:has-error={Boolean(error)}
    aria-invalid={Boolean(error)}
    aria-describedby={error || success || helper ? hintId : undefined}
    bind:value
    {onblur}
  >

  {#if error}
    <p id={hintId} class="message error" role="alert">{error}</p>
  {:else if success}
    <p id={hintId} class="message success">{success}</p>
  {:else if helper}
    <p id={hintId} class="message helper">{helper}</p>
  {/if}
</div>

<style>
  .field {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .label {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .required {
    margin-left: 0.125rem;
  }

  .input {
    width: 100%;
    height: var(--control-height);
    padding: 0 0.875rem;
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    color: var(--color-text);
    outline: none;
    transition: border-color var(--transition-fast);
  }

  .input::placeholder {
    color: var(--color-text-muted);
  }

  .input:focus {
    border-color: var(--color-border-focus);
  }

  .input.has-error {
    border-color: var(--color-danger);
  }

  .message {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.35;
  }

  .helper {
    color: var(--color-text-muted);
  }

  .success {
    color: var(--color-success);
    font-weight: 600;
  }

  .error {
    color: var(--color-danger);
    font-weight: 500;
  }
</style>
