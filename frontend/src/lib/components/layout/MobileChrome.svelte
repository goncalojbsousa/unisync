<script lang="ts">
  import UnreadBadge from "$lib/components/chat/UnreadBadge.svelte";
  import NavIcon from "$lib/components/layout/NavIcon.svelte";
  import NotificationsMenu from "$lib/components/layout/NotificationsMenu.svelte";
  import { isNavItemActive, type NavItem } from "$lib/components/layout/navigation";
  import Avatar from "$lib/components/ui/Avatar.svelte";
  import BrandLogo from "$lib/components/ui/BrandLogo.svelte";

  interface Props {
    mode: "header" | "bottom";
    userName?: string;
    userImage?: string | null;
    mobileRolePrefix?: string;
    profileHref?: string;
    items?: NavItem[];
    activePath?: string;
    unreadMessages?: number;
  }

  let {
    mode,
    userName = "",
    userImage = null,
    mobileRolePrefix = "Estudante",
    profileHref = "/perfil",
    items = [],
    activePath = "/",
    unreadMessages = 0,
  }: Props = $props();
</script>

{#if mode === "header"}
  <header class="mobile-header">
    <div class="mobile-brand">
      <BrandLogo theme="dark" />
      <span class="mobile-sub">{mobileRolePrefix}, 1.º semestre</span>
    </div>
    <div class="mobile-actions">
      <NotificationsMenu theme="dark" />
      <a class="mobile-avatar" href={profileHref} title={userName} aria-label="Perfil">
        <Avatar name={userName} image={userImage} />
      </a>
    </div>
  </header>
{:else}
  <nav class="bottom-nav" aria-label="Navegação inferior">
    {#each items as item (item.id)}
      {@const isActive = isNavItemActive(item.id, activePath)}
      <a
        class="bottom-link"
        class:active={isActive}
        href={item.href}
        aria-current={isActive ? "page" : undefined}
      >
        <span class="bottom-icon" aria-hidden="true"><NavIcon id={item.id} /></span>
        <span>{item.shortLabel ?? item.label}</span>
        {#if item.id === "conversas"}
          <span class="bottom-badge"><UnreadBadge count={unreadMessages} /></span>
        {/if}
      </a>
    {/each}
  </nav>
{/if}

<style>
  .mobile-header :focus-visible,
  .bottom-nav :focus-visible {
    box-shadow: var(--focus-ring-dark);
  }

  .mobile-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.875rem var(--space-5);
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .mobile-brand {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .mobile-brand :global(.logo) {
    height: 1.625rem;
  }

  .mobile-sub {
    font-size: var(--text-xs);
    color: var(--color-hero-muted);
  }

  .mobile-actions {
    display: flex;
    align-items: center;
    gap: 0.625rem;
  }

  .mobile-actions :global(.notifications-trigger) {
    border-radius: var(--radius-pill);
  }

  .mobile-avatar {
    width: 2.25rem;
    height: 2.25rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-hero-card);
    border: 1px solid var(--color-hero-border);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-xs);
    font-weight: 700;
  }

  .bottom-nav {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: var(--z-nav);
    background-color: var(--color-hero-bg);
    border-top: 1px solid var(--color-hero-border);
    display: grid;
    grid-auto-flow: column;
    /* Colunas iguais; se as etiquetas não couberem (admin), a barra desliza na horizontal */
    grid-auto-columns: minmax(max-content, 1fr);
    overflow-x: auto;
    scrollbar-width: none;
    padding: var(--space-2) var(--space-1) calc(var(--space-2) + env(safe-area-inset-bottom));
  }

  .bottom-link {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-1);
    white-space: nowrap;
    font-size: var(--text-2xs);
    font-weight: 600;
    color: var(--color-hero-muted);
    transition: color var(--transition-fast);
  }

  .bottom-link.active {
    color: var(--color-hero-text);
    font-weight: 700;
  }

  .bottom-link.active .bottom-icon {
    color: var(--color-primary);
  }

  .bottom-icon {
    width: 1.25rem;
    height: 1.25rem;
    display: inline-flex;
  }

  /* No canto do ícone */
  .bottom-badge {
    position: absolute;
    top: -0.125rem;
    left: calc(50% + 0.25rem);
    display: inline-flex;
  }

  @media (min-width: 960px) {
    .mobile-header,
    .bottom-nav {
      display: none;
    }
  }
</style>
