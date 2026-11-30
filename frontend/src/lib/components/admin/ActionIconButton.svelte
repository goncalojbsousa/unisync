<script lang="ts">
  export type ActionIconName = "ban" | "check-circle" | "edit" | "trash" | "confirm" | "cancel";
  export type ActionIconTone = "amber" | "green" | "blue" | "danger" | "muted";

  interface Props {
    icon: ActionIconName;
    tone: ActionIconTone;
    title: string;
    ariaLabel: string;
    disabled?: boolean;
    onclick: () => void;
  }

  let { icon, tone, title, ariaLabel, disabled = false, onclick }: Props = $props();
</script>

<button
  type="button"
  class="icon-btn tone-{tone}"
  {disabled}
  {title}
  aria-label={ariaLabel}
  {onclick}
>
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    {#if icon === "ban"}
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.5" />
      <path
        d="M4.2 11.8L11.8 4.2"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
      />
    {:else if icon === "check-circle"}
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.5" />
      <path
        d="M5.5 8.2L7.2 9.9L10.6 6.3"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    {:else if icon === "edit"}
      <path
        d="M11.2 2.8L13.2 4.8L5.4 12.6L2.8 13.2L3.4 10.6L11.2 2.8Z"
        stroke="currentColor"
        stroke-width="1.45"
        stroke-linejoin="round"
      />
    {:else if icon === "trash"}
      <path
        d="M3 4.5H13M6 4.5V3.2C6 2.8 6.3 2.5 6.7 2.5H9.3C9.7 2.5 10 2.8 10 3.2V4.5M4.5 4.5L5.1 12.6C5.15 13.1 5.55 13.5 6.05 13.5H9.95C10.45 13.5 10.85 13.1 10.9 12.6L11.5 4.5"
        stroke="currentColor"
        stroke-width="1.45"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    {:else if icon === "confirm"}
      <path
        d="M3.5 8.5L6.5 11.5L12.5 4.5"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    {:else}
      <path
        d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
      />
    {/if}
  </svg>
</button>

<style>
  .icon-btn {
    width: 1.85rem;
    height: 1.85rem;
    padding: 0;
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
      background-color var(--transition-fast),
      opacity var(--transition-fast);
  }

  .icon-btn svg {
    width: 1rem;
    height: 1rem;
  }

  .icon-btn:hover:not(:disabled) {
    background-color: var(--color-bg-subtle);
  }

  .icon-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .tone-amber {
    color: var(--color-warning);
  }

  .tone-green {
    color: var(--color-success);
  }

  .tone-blue {
    color: var(--color-tint-blue-text);
  }

  .tone-danger {
    color: var(--color-danger);
  }

  .tone-muted {
    color: var(--color-text-muted);
  }
</style>
