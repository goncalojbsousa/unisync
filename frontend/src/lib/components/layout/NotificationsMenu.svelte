<script lang="ts">
  export interface NotificationItem {
    id: string;
    title: string;
    description?: string;
    time?: string;
    unread?: boolean;
  }

  interface Props {
    count?: number;
    items?: NotificationItem[];
    theme?: "light" | "dark";
  }

  let { count = 0, items = [], theme = "light" }: Props = $props();

  let isOpen = $state(false);
  let menuEl = $state<HTMLDivElement | null>(null);

  const unreadCount = $derived(
    items.length > 0 ? items.filter((item) => item.unread).length : count
  );

  const ariaLabel = $derived(
    unreadCount > 0
      ? `Notificações (${unreadCount} ${unreadCount === 1 ? "nova" : "novas"})`
      : "Notificações"
  );

  function handleWindowClick(event: MouseEvent) {
    if (!isOpen || !menuEl) return;
    if (!menuEl.contains(event.target as Node)) {
      isOpen = false;
    }
  }

  function handleWindowKeydown(event: KeyboardEvent) {
    if (isOpen && event.key === "Escape") {
      isOpen = false;
    }
  }
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleWindowKeydown} />

<div class="notifications-anchor" class:dark={theme === "dark"} bind:this={menuEl}>
  <button
    type="button"
    class="notifications-trigger"
    class:open={isOpen}
    aria-label={ariaLabel}
    aria-haspopup="dialog"
    aria-expanded={isOpen}
    onclick={() => {
      isOpen = !isOpen;
    }}
  >
    <svg class="bell-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 3.5C7.5 3.5 5.5 5.5 5.5 8V11.5L4 13.5H16L14.5 11.5V8C14.5 5.5 12.5 3.5 10 3.5Z"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
      <path
        d="M8.5 15.8C8.9 16.5 9.4 16.8 10 16.8C10.6 16.8 11.1 16.5 11.5 15.8"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </svg>

    {#if unreadCount > 0}
      <span class="badge" aria-hidden="true">{unreadCount > 9 ? "9+" : unreadCount}</span>
    {/if}
  </button>

  {#if isOpen}
    <div class="notifications-popover" role="dialog" aria-label="Notificações">
      <div class="popover-header">
        <strong class="popover-title">Notificações</strong>
        {#if unreadCount > 0}
          <span class="popover-count">{unreadCount} por ler</span>
        {/if}
      </div>

      {#if items.length === 0}
        <div class="popover-empty">
          <p class="empty-title">Sem notificações por agora</p>
          <p class="empty-copy">
            Quando houver novidades sobre avaliações ou propostas, vais vê-las aqui.
          </p>
        </div>
      {:else}
        <ul class="notifications-list">
          {#each items as item (item.id)}
            <li class="notification-item" class:unread={item.unread}>
              <div class="item-head">
                <strong class="item-title">{item.title}</strong>
                {#if item.time}
                  <span class="item-time">{item.time}</span>
                {/if}
              </div>
              {#if item.description}
                <p class="item-desc">{item.description}</p>
              {/if}
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  {/if}
</div>

<style>
  .notifications-anchor {
    position: relative;
    display: inline-flex;
  }

  .notifications-trigger {
    position: relative;
    width: var(--button-height);
    height: var(--button-height);
    padding: 0;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast),
      transform var(--transition-press);
  }

  .notifications-trigger:active {
    transform: var(--press-scale);
  }

  .notifications-trigger.open {
    background-color: var(--color-bg-subtle);
    color: var(--color-text);
  }

  @media (hover: hover) and (pointer: fine) {
    .notifications-trigger:hover {
      background-color: var(--color-bg-subtle);
      color: var(--color-text);
    }

    .dark .notifications-trigger:hover {
      background-color: var(--color-hero-card);
      border-color: var(--color-primary);
      color: var(--color-primary);
    }
  }

  .dark .notifications-trigger:focus-visible {
    box-shadow: var(--focus-ring-dark);
  }

  .dark .notifications-trigger {
    border-radius: var(--radius-pill);
    border-color: var(--color-hero-border);
    background-color: var(--color-hero-card);
    color: var(--color-hero-text);
  }

  .dark .notifications-trigger.open {
    border-color: var(--color-primary);
    background-color: var(--color-hero-card);
    color: var(--color-primary);
  }

  .bell-icon {
    width: 1.15rem;
    height: 1.15rem;
  }

  .badge {
    position: absolute;
    top: -0.25rem;
    right: -0.25rem;
    min-width: 1.125rem;
    height: 1.125rem;
    padding: 0 0.25rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary);
    color: var(--color-primary-text);
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 700;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 2px solid var(--color-surface);
  }

  .dark .badge {
    border-color: var(--color-hero-bg);
  }

  .notifications-popover {
    position: absolute;
    top: calc(100% + 0.5rem);
    right: 0;
    z-index: 40;
    width: min(20rem, calc(100vw - 2rem));
    border-radius: var(--radius-lg);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    box-shadow: var(--shadow-popover);
    color: var(--color-text);
    overflow: hidden;
  }

  .popover-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--color-border);
  }

  .popover-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .popover-count {
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-muted);
  }

  .popover-empty {
    padding: var(--space-6) var(--space-4);
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .empty-title {
    margin: 0;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text);
  }

  .empty-copy {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.45;
  }

  .notifications-list {
    list-style: none;
    margin: 0;
    padding: 0;
    max-height: 20rem;
    overflow-y: auto;
  }

  .notification-item {
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .notification-item:last-child {
    border-bottom: none;
  }

  .notification-item.unread {
    background-color: var(--color-bg-subtle);
  }

  .item-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .item-title {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .item-time {
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
    flex-shrink: 0;
  }

  .item-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.4;
  }
</style>
