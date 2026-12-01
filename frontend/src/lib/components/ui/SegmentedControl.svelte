<script lang="ts" generics="T extends string">
  interface Option {
    value: T;
    label: string;
  }

  interface Props {
    options: readonly Option[];
    value: T;
    label: string;
    onchange?: (value: T) => void;
  }

  let { options, value = $bindable(), label, onchange }: Props = $props();
</script>

<fieldset class="seg">
  <legend>{label}</legend>
  {#each options as option (option.value)}
    <button
      type="button"
      class:on={option.value === value}
      aria-pressed={option.value === value}
      onclick={() => {
        value = option.value;
        onchange?.(option.value);
      }}
    >
      {option.label}
    </button>
  {/each}
</fieldset>

<style>
  .seg {
    position: relative;
    margin: 0;
    min-width: 0;
    display: inline-flex;
    padding: 3px;
    gap: 2px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
  }

  legend {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  button {
    height: 2rem;
    padding: 0 0.875rem;
    border: 0;
    border-radius: 7px;
    background: none;
    font-size: 0.84375rem;
    font-weight: 600;
    color: var(--color-text-muted);
    white-space: nowrap;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast),
      transform var(--transition-press);
  }

  button:active {
    transform: var(--press-scale);
  }

  button.on {
    background-color: var(--color-text);
    color: var(--color-on-dark);
  }

  @media (hover: hover) and (pointer: fine) {
    button:not(.on):hover {
      background-color: var(--color-surface);
      color: var(--color-text);
    }
  }
</style>
