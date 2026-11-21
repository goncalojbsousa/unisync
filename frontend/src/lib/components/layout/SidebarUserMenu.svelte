<script lang="ts">
  import { goto } from "$app/navigation";
  import { logoutSession } from "$lib/auth/service";
  import { getUserInitials } from "$lib/onboarding/catalog";

  interface Props {
    userName: string;
    userRoleLabel: string;
    profileHref: string;
  }

  let { userName, userRoleLabel, profileHref }: Props = $props();

  let isOpen = $state(false);
  let isLoggingOut = $state(false);
  let anchorEl = $state<HTMLDivElement | null>(null);

  const userInitials = $derived(getUserInitials(userName));

  async function handleLogout() {
    isLoggingOut = true;
    await logoutSession();
    isLoggingOut = false;
    isOpen = false;
    await goto("/login", { replaceState: true });
  }

  function handleWindowClick(event: MouseEvent) {
    if (!isOpen || !anchorEl) return;
    if (!anchorEl.contains(event.target as Node)) {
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

<div class="user-menu-anchor" bind:this={anchorEl}>
  {#if isOpen}
    <div class="user-menu" role="menu" aria-label="Opções da conta">
      <a
        class="user-menu-item"
        role="menuitem"
        href={profileHref}
        onclick={() => {
          isOpen = false;
        }}
      >
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="7" r="3" stroke="currentColor" stroke-width="1.6" />
          <path
            d="M4.5 16.2C5.4 13.5 7.4 12.2 10 12.2C12.6 12.2 14.6 13.5 15.5 16.2"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          />
        </svg>
        <span>Página do perfil</span>
      </a>

      <div class="user-menu-divider" role="separator"></div>

      <button
        type="button"
        class="user-menu-item danger"
        role="menuitem"
        disabled={isLoggingOut}
        onclick={handleLogout}
      >
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M12.5 5.5V4.5C12.5 3.7 11.8 3 11 3H5C4.2 3 3.5 3.7 3.5 4.5V15.5C3.5 16.3 4.2 17 5 17H11C11.8 17 12.5 16.3 12.5 15.5V14.5"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          />
          <path
            d="M9 10H16.5M14 7.5L16.5 10L14 12.5"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>{isLoggingOut ? "A terminar..." : "Terminar sessão"}</span>
      </button>
    </div>
  {/if}

  <button
    type="button"
    class="user-card"
    class:open={isOpen}
    aria-haspopup="menu"
    aria-expanded={isOpen}
    onclick={() => {
      isOpen = !isOpen;
    }}
  >
    <span class="user-avatar" aria-hidden="true">{userInitials}</span>
    <span class="user-copy">
      <strong class="user-name">{userName}</strong>
      <span class="user-role">{userRoleLabel}</span>
    </span>
    <svg class="user-chevron" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M6.5 12L10 8.5L13.5 12"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>
</div>

<style>
  .user-menu-anchor {
    position: relative;
    margin: 0 var(--space-1);
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-hero-border);
  }

  .user-card {
    width: 100%;
    text-align: left;
    display: flex;
    align-items: center;
    gap: 0.625rem;
    padding: 0.45rem 0.55rem;
    border-radius: var(--radius-sm);
    background-color: transparent;
    border: 1px solid transparent;
    color: var(--color-hero-text);
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .user-card:hover,
  .user-card.open {
    background-color: var(--color-hero-card);
    border-color: var(--color-hero-border);
  }

  .user-avatar {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-hero-card);
    border: 1px solid var(--color-hero-border);
    color: var(--color-primary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.72rem;
    font-weight: 800;
    flex-shrink: 0;
  }

  .user-copy {
    display: flex;
    flex-direction: column;
    gap: 0.05rem;
    min-width: 0;
    flex: 1;
  }

  .user-name {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-hero-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .user-role {
    font-size: var(--text-eyebrow);
    color: var(--color-hero-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .user-chevron {
    width: 1rem;
    height: 1rem;
    color: var(--color-hero-muted);
    flex-shrink: 0;
    transition: transform var(--transition-fast);
  }

  .user-card.open .user-chevron {
    transform: rotate(180deg);
    color: var(--color-primary);
  }

  .user-menu {
    position: absolute;
    left: 0;
    right: 0;
    bottom: calc(100% + 0.5rem);
    z-index: 30;
    padding: 0.35rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-card);
    border: 1px solid var(--color-hero-border);
    box-shadow: var(--shadow-popover-dark);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .user-menu-item {
    width: 100%;
    border: none;
    background: transparent;
    padding: 0.55rem 0.65rem;
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-hero-text);
    text-decoration: none;
    text-align: left;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .user-menu-item:hover:not(:disabled) {
    background-color: var(--color-hero-bg);
  }

  .user-menu-item svg {
    width: 1rem;
    height: 1rem;
    color: var(--color-hero-muted);
    flex-shrink: 0;
  }

  .user-menu-item:hover svg {
    color: var(--color-primary);
  }

  .user-menu-item.danger {
    color: var(--color-load-high-bg);
  }

  .user-menu-item.danger svg {
    color: var(--color-load-high-border);
  }

  .user-menu-item.danger:hover:not(:disabled) {
    background-color: var(--color-hero-bg);
    color: var(--color-load-high-border);
  }

  .user-menu-divider {
    height: 1px;
    background-color: var(--color-hero-border);
    margin: 0.1rem 0.25rem;
  }
</style>
