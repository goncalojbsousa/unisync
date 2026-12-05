<script lang="ts">
  import { goto } from "$app/navigation";
  import { type AppNotification, formatNotificationTime } from "$lib/notifications/service";
  import { notificationsStore } from "$lib/notifications/store.svelte";

  interface Props {
    theme?: "light" | "dark";
  }

  let { theme = "light" }: Props = $props();

  let isOpen = $state(false);
  let menuEl = $state<HTMLDivElement | null>(null);

  const items = $derived(notificationsStore.items);
  const unreadCount = $derived(notificationsStore.unreadCount);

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

  async function handleSelect(item: AppNotification) {
    if (!item.isRead) {
      void notificationsStore.markRead(item.id);
    }
    if (item.actionUrl) {
      isOpen = false;
      await goto(item.actionUrl);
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
      if (isOpen) void notificationsStore.load(true);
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
        <div class="popover-heading">
          <strong class="popover-title">Notificações</strong>
          {#if unreadCount > 0}
            <span class="popover-count">{unreadCount} por ler</span>
          {/if}
        </div>
        {#if unreadCount > 0}
          <button
            type="button"
            class="mark-all-btn"
            onclick={() => void notificationsStore.markAllRead()}
          >
            Marcar todas
          </button>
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
            <li class="notification-row">
              <button
                type="button"
                class="notification-item"
                class:unread={!item.isRead}
                onclick={() => void handleSelect(item)}
              >
                <div class="item-head">
                  <strong class="item-title">
                    {#if !item.isRead}
                      <span class="unread-dot" aria-hidden="true"></span>
                    {/if}
                    <span>{item.title}</span>
                  </strong>
                  <span class="item-time">{formatNotificationTime(item.createdAt)}</span>
                </div>
                <p class="item-desc">{item.body}</p>
                {#if item.actionLabel}
                  <span class="item-action">{item.actionLabel} →</span>
                {/if}
              </button>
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

    .mark-all-btn:hover {
      color: var(--color-text);
    }

    .notification-item:hover {
      background-color: var(--color-bg-subtle);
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
    z-index: var(--z-popover);
    width: min(22rem, calc(100vw - 2rem));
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

  .popover-heading {
    display: flex;
    align-items: baseline;
    gap: var(--space-2);
  }

  .popover-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .popover-count {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 600;
    color: var(--color-text-muted);
  }

  .mark-all-btn {
    padding: 0;
    border: 0;
    background: none;
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-muted);
    transition: color var(--transition-fast);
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
    max-height: 22rem;
    overflow-y: auto;
  }

  .notification-row {
    border-bottom: 1px solid var(--color-border-subtle);
  }

  .notification-row:last-child {
    border-bottom: none;
  }

  .notification-item {
    width: 100%;
    text-align: left;
    border: 0;
    background: transparent;
    padding: var(--space-3) var(--space-4);
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    transition: background-color var(--transition-fast);
  }

  .notification-item.unread {
    background-color: var(--color-primary-wash);
  }

  .item-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .item-title {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .unread-dot {
    width: 0.4375rem;
    height: 0.4375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary);
    flex-shrink: 0;
  }

  .item-time {
    font-family: var(--font-mono);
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

  .item-action {
    margin-top: 0.15rem;
    font-size: var(--text-2xs);
    font-weight: 700;
    color: var(--color-primary-ink);
  }
</style>
