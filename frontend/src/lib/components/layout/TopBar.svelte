<script lang="ts">
  import NotificationsMenu from "$lib/components/layout/NotificationsMenu.svelte";
  import Button from "$lib/components/ui/Button.svelte";

  export interface TopBarAction {
    label: string;
    icon?: "vote" | "user-plus" | "plus" | "election";
    onclick: () => void;
  }

  interface Props {
    courseLabel: string;
    schoolLabel: string;
    onAddAssessment?: () => void;
    secondaryAction?: TopBarAction;
  }

  let { courseLabel, schoolLabel, onAddAssessment, secondaryAction }: Props = $props();
</script>

<header class="desktop-topbar">
  <div class="crumb">
    <strong>{courseLabel}</strong>
    <span class="crumb-sep" aria-hidden="true">/</span>
    <span class="crumb-school">{schoolLabel}</span>
  </div>

  <div class="topbar-actions">
    <NotificationsMenu theme="light" />
    {#if secondaryAction}
      <Button variant="ghost" onclick={secondaryAction.onclick}>
        {#if secondaryAction.icon === "user-plus"}
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="6.25" cy="5.25" r="2.25" stroke="currentColor" stroke-width="1.4" />
            <path
              d="M2.25 13c.4-2.1 2-3.25 4-3.25s3.6 1.15 4 3.25"
              stroke="currentColor"
              stroke-width="1.4"
              stroke-linecap="round"
            />
            <path
              d="M12.25 5.5v4M10.25 7.5h4"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            />
          </svg>
        {:else if secondaryAction.icon === "election"}
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M8 2.25L9.7 5.7L13.5 6.25L10.75 8.95L11.4 12.75L8 10.95L4.6 12.75L5.25 8.95L2.5 6.25L6.3 5.7L8 2.25Z"
              stroke="currentColor"
              stroke-width="1.4"
              stroke-linejoin="round"
            />
          </svg>
        {:else if secondaryAction.icon === "plus"}
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M8 3.5v9M3.5 8h9"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
            />
          </svg>
        {:else}
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect
              x="2.5"
              y="2.5"
              width="11"
              height="11"
              rx="2"
              stroke="currentColor"
              stroke-width="1.4"
            />
            <path
              d="M5.5 8.25L7.25 10L10.75 6.25"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        {/if}
        <span>{secondaryAction.label}</span>
      </Button>
    {/if}
    {#if onAddAssessment}
      <Button onclick={onAddAssessment}>
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M8 3.5v9M3.5 8h9"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
          />
        </svg>
        <span>Adicionar avaliação</span>
      </Button>
    {/if}
  </div>
</header>

<style>
  .desktop-topbar {
    display: none;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    min-height: var(--topbar-height);
    padding: 0 var(--space-10);
    background-color: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
  }

  .crumb {
    display: flex;
    align-items: baseline;
    gap: var(--space-3);
    min-width: 0;
    white-space: nowrap;
  }

  .crumb strong {
    font-size: 0.9375rem;
    font-weight: 700;
  }

  .crumb-sep {
    color: var(--color-text-decor);
  }

  .crumb-school {
    font-size: 0.90625rem;
    color: var(--color-text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .topbar-actions {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    flex-shrink: 0;
  }

  @media (min-width: 960px) {
    .desktop-topbar {
      display: flex;
    }
  }
</style>
