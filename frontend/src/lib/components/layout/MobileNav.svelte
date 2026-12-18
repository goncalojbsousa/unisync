<script lang="ts">
  import UnreadBadge from "$lib/components/chat/UnreadBadge.svelte";
  import NavIcon from "$lib/components/layout/NavIcon.svelte";
  import { isNavItemActive, type NavItem } from "$lib/components/layout/navigation";

  interface Props {
    items: NavItem[];
    activePath: string;
    unreadMessages: number;
  }

  let { items, activePath, unreadMessages }: Props = $props();
</script>

<nav class="bottom-nav" aria-label="Navegação inferior">
  {#each items as item (item.id)}
    {@const isActive = isNavItemActive(item.href, activePath)}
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

<style>
  .bottom-nav :focus-visible {
    box-shadow: var(--focus-ring-dark);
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
    .bottom-nav {
      display: none;
    }
  }
</style>
