<script lang="ts">
  import { goto } from "$app/navigation";
  import { logoutSession } from "$lib/auth/service";
  import Avatar from "$lib/components/ui/Avatar.svelte";

  interface Props {
    userName: string;
    userImage: string | null;
    userRoleLabel: string;
    profileHref: string;
    active?: boolean;
  }

  let { userName, userImage, userRoleLabel, profileHref, active = false }: Props = $props();

  let isOpen = $state(false);
  let isLoggingOut = $state(false);
  let anchorEl = $state<HTMLDivElement | null>(null);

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

      <hr class="user-menu-divider">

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
    class:active
    aria-haspopup="menu"
    aria-expanded={isOpen}
    onclick={() => {
      isOpen = !isOpen;
    }}
  >
    <span class="user-avatar" aria-hidden="true"><Avatar name={userName} image={userImage} /></span>
    <span class="user-copy">
      <strong class="user-name">{userName}</strong>
      <span class="user-role">{active ? "Perfil e preferências" : userRoleLabel}</span>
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
  }

  .user-card {
    width: 100%;
    text-align: left;
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: 1.125rem var(--space-6) 1.125rem 1.3125rem;
    border: 0;
    border-top: 1px solid var(--color-hero-border);
    border-left: 3px solid transparent;
    background-color: transparent;
    color: var(--color-hero-text);
    transition: background-color var(--transition-fast);
  }

  .user-card.open {
    background-color: var(--color-hero-hover);
  }

  .user-card.active {
    background-color: var(--color-primary-wash);
    border-left-color: var(--color-primary);
  }

  .user-avatar {
    width: 2.25rem;
    height: 2.25rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-primary-border);
    background-color: var(--color-primary-wash);
    color: var(--color-primary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 700;
    flex-shrink: 0;
  }

  .user-card.active .user-avatar {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
    color: var(--color-primary-text);
  }

  .user-copy {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    min-width: 0;
    flex: 1;
  }

  .user-name {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-hero-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .user-role {
    font-size: 0.78125rem;
    color: var(--color-hero-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .user-card.active .user-role {
    color: var(--color-primary);
  }

  .user-chevron {
    width: 1rem;
    height: 1rem;
    color: var(--color-hero-muted);
    flex-shrink: 0;
    transition: transform 200ms var(--ease-out);
  }

  .user-card.open .user-chevron {
    transform: rotate(180deg);
    color: var(--color-primary);
  }

  @keyframes menu-in {
    from {
      opacity: 0;
      transform: translateY(4px) scale(0.98);
    }
  }

  .user-menu {
    position: absolute;
    left: var(--space-3);
    right: var(--space-3);
    bottom: calc(100% + 0.5rem);
    z-index: var(--z-popover);
    padding: 0.375rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-card);
    border: 1px solid var(--color-hero-border);
    box-shadow: var(--shadow-popover-dark);
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    transform-origin: bottom center;
    animation: menu-in 180ms var(--ease-out);
  }

  .user-menu-item {
    width: 100%;
    border: none;
    background: transparent;
    padding: 0.5625rem 0.625rem;
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--color-hero-text);
    text-align: left;
    transition: background-color var(--transition-fast);
  }

  .user-menu-item svg {
    width: 1rem;
    height: 1rem;
    color: var(--color-hero-muted);
    flex-shrink: 0;
  }

  .user-menu-item.danger,
  .user-menu-item.danger svg {
    color: var(--color-load-high);
  }

  .user-menu-divider {
    border: 0;
    height: 1px;
    background-color: var(--color-hero-border);
    margin: 0.125rem 0.25rem;
  }

  @media (hover: hover) and (pointer: fine) {
    .user-card:not(.active):hover {
      background-color: var(--color-hero-hover);
    }

    .user-menu-item:hover:not(:disabled) {
      background-color: var(--color-hero-bg);
    }

    .user-menu-item:not(.danger):hover svg {
      color: var(--color-primary);
    }
  }
</style>
