<script lang="ts">
  interface Props {
    checked: boolean;
    label: string;
    disabled?: boolean;
    onchange?: (checked: boolean) => void;
  }

  let { checked = $bindable(), label, disabled = false, onchange }: Props = $props();
</script>

<button
  type="button"
  role="switch"
  class="switch"
  class:on={checked}
  aria-checked={checked}
  aria-label={label}
  {disabled}
  onclick={() => {
    checked = !checked;
    onchange?.(checked);
  }}
>
  <span class="knob" aria-hidden="true"></span>
</button>

<style>
  .switch {
    position: relative;
    width: 3rem;
    height: 1.75rem;
    padding: 0;
    border: 0;
    border-radius: var(--radius-pill);
    background-color: var(--color-border-strong);
    flex-shrink: 0;
    transition:
      background-color var(--transition-fast),
      transform var(--transition-press);
  }

  .switch:active:not(:disabled) {
    transform: var(--press-scale);
  }

  .switch.on {
    background-color: var(--color-text);
  }

  .switch:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .knob {
    position: absolute;
    top: 4px;
    left: 4px;
    width: 1.25rem;
    height: 1.25rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    transition: transform 200ms var(--ease-out);
  }

  .switch.on .knob {
    transform: translateX(1.25rem);
  }
</style>
