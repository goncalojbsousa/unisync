<script lang="ts">
import type { Snippet } from "svelte";
import { goto } from "$app/navigation";
import { page } from "$app/state";
import { logoutSession } from "$lib/auth/service";
import NotificationsMenu from "$lib/components/layout/NotificationsMenu.svelte";
import BrandLogo from "$lib/components/ui/BrandLogo.svelte";
import Button from "$lib/components/ui/Button.svelte";
import { getUserInitials } from "$lib/onboarding/catalog";

interface Props {
  courseLabel: string;
  schoolLabel?: string;
  userName: string;
  userRoleLabel?: string;
  unitsCount: number;
  notificationsCount?: number;
  profileHref?: string;
  onAddAssessment?: () => void;
  onOpenProposal?: () => void;
  children: Snippet;
}

let {
  courseLabel,
  schoolLabel = "Escola Superior de Tecnologia e Gestão",
  userName,
  userRoleLabel = "Estudante · UNIPVC",
  unitsCount,
  notificationsCount = 0,
  profileHref = "/perfil",
  onAddAssessment,
  onOpenProposal,
  children,
}: Props = $props();

let isUserMenuOpen = $state(false);
let isLoggingOut = $state(false);
let userMenuEl = $state<HTMLDivElement | null>(null);

async function handleLogout() {
  isLoggingOut = true;
  await logoutSession();
  isLoggingOut = false;
  isUserMenuOpen = false;
  await goto("/login", { replaceState: true });
}

function handleWindowClick(event: MouseEvent) {
  if (!isUserMenuOpen || !userMenuEl) return;
  if (!userMenuEl.contains(event.target as Node)) {
    isUserMenuOpen = false;
  }
}

function handleWindowKeydown(event: KeyboardEvent) {
  if (isUserMenuOpen && event.key === "Escape") {
    isUserMenuOpen = false;
  }
}

const navItems = [
  { id: "calendario", label: "Calendário", href: "/" },
  { id: "propostas", label: "Propostas", href: "/propostas" },
  { id: "docente", label: "Vista docente", href: "/#carga" },
  { id: "perfil", label: "Perfil", href: "/perfil" },
] as const;

const activePath = $derived(page.url.pathname);

function isNavItemActive(itemId: (typeof navItems)[number]["id"]): boolean {
  if (itemId === "calendario") return activePath === "/";
  if (itemId === "propostas") return activePath.startsWith("/propostas");
  if (itemId === "perfil") return activePath.startsWith("/perfil");
  return false;
}
const userInitials = $derived(getUserInitials(userName));
</script>

{#snippet navIcon(id: (typeof navItems)[number]["id"])}
  {#if id === "calendario"}
    <svg viewBox="0 0 20 20" fill="none">
      <rect x="3" y="3" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
      <rect x="11" y="3" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
      <rect x="3" y="11" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
      <rect x="11" y="11" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
    </svg>
  {:else if id === "propostas"}
    <svg viewBox="0 0 20 20" fill="none">
      <rect x="4" y="3" width="12" height="14" rx="2" stroke="currentColor" stroke-width="1.6" />
      <path
        d="M7.5 10L9.2 11.7L12.8 8.1"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  {:else if id === "docente"}
    <svg viewBox="0 0 20 20" fill="none">
      <path
        d="M10 4L17 7.5L10 11L3 7.5L10 4Z"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
      <path
        d="M6 9.5V13C6 14.4 7.8 15.5 10 15.5C12.2 15.5 14 14.4 14 13V9.5"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </svg>
  {:else}
    <svg viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="7" r="3" stroke="currentColor" stroke-width="1.6" />
      <path
        d="M4.5 16.2C5.4 13.5 7.4 12.2 10 12.2C12.6 12.2 14.6 13.5 15.5 16.2"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </svg>
  {/if}
{/snippet}

<svelte:window onclick={handleWindowClick} onkeydown={handleWindowKeydown} />

<div class="app-shell">
  <!-- Sidebar escura (desktop) -->
  <aside class="sidebar">
    <div class="sidebar-top">
      <a class="sidebar-brand" href="/">
        <BrandLogo theme="dark" />
        <span class="brand-caption">CALENDÁRIO COLABORATIVO</span>
      </a>

      <div class="institution-badge">
        <span>UNIPVC · ESTG</span>
        <span class="institution-dot" aria-hidden="true"></span>
      </div>

      <nav class="side-nav" aria-label="Navegação principal">
        {#each navItems.filter((item) => item.id !== "perfil") as item (item.id)}
          {@const isActive = isNavItemActive(item.id)}
          <a class="nav-link" class:active={isActive} href={item.href}>
            <span class="nav-icon" aria-hidden="true">
              {@render navIcon(item.id)}
            </span>
            <span>{item.label}</span>
          </a>
        {/each}
      </nav>
    </div>

    <div class="sidebar-bottom">
      <div class="term-card">
        <span class="term-eyebrow">ANO LETIVO 2025/26</span>
        <strong class="term-title">1.º semestre</strong>
        <span class="term-meta">15 semanas · {unitsCount} {unitsCount === 1 ? "UC ativa" : "UCs ativas"}</span>
      </div>

      <div class="user-menu-anchor" bind:this={userMenuEl}>
      {#if isUserMenuOpen}
        <div class="user-menu" role="menu" aria-label="Opções da conta">
          <a
            class="user-menu-item"
            role="menuitem"
            href={profileHref}
            onclick={() => {
              isUserMenuOpen = false;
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
        class:open={isUserMenuOpen}
        aria-haspopup="menu"
        aria-expanded={isUserMenuOpen}
        onclick={() => {
          isUserMenuOpen = !isUserMenuOpen;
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
    </div>
  </aside>

  <!-- Coluna principal -->
  <div class="main-column">
    <!-- Cabeçalho mobile escuro -->
    <header class="mobile-header">
      <div class="mobile-brand">
        <BrandLogo theme="dark" />
        <span class="mobile-sub">Estudante · 1.º semestre</span>
      </div>
      <div class="mobile-actions">
        {#if onOpenProposal}
          <Button size="sm" onclick={onOpenProposal}>Abrir votação</Button>
        {/if}
        <NotificationsMenu count={notificationsCount} theme="dark" />
        <span class="avatar-initials" aria-label={userName}>{userInitials}</span>
      </div>
    </header>

    <!-- Cabeçalho desktop claro -->
    <header class="desktop-topbar">
      <div class="course-info">
        <strong class="course-name">{courseLabel}</strong>
        <span class="school-name">{schoolLabel}</span>
      </div>

      <div class="topbar-actions">
        <span class="sync-status">
          <span class="sync-dot" aria-hidden="true"></span>
          <span>Atualizado agora</span>
        </span>
        <NotificationsMenu count={notificationsCount} theme="light" />
        {#if onOpenProposal}
          <Button size="sm" onclick={onOpenProposal}>Abrir votação</Button>
        {/if}
        <Button size="sm" onclick={onAddAssessment}>
          <span aria-hidden="true">+</span>
          <span>Adicionar avaliação</span>
        </Button>
      </div>
    </header>

    <main class="page-content">
      <div class="mobile-cta">
        <Button fullWidth onclick={onAddAssessment}>
          <span aria-hidden="true">+</span>
          <span>Adicionar avaliação</span>
        </Button>
      </div>

      {@render children()}
    </main>
  </div>

  <!-- Navegação inferior (telemóvel) -->
  <nav class="bottom-nav" aria-label="Navegação inferior">
    {#each navItems as item (item.id)}
      {@const isActive = isNavItemActive(item.id)}
      <a class="bottom-link" class:active={isActive} href={item.href}>
        <span class="bottom-icon" aria-hidden="true">
          {@render navIcon(item.id)}
        </span>
        <span>{item.label}</span>
      </a>
    {/each}
  </nav>
</div>

<style>
  .app-shell {
    min-height: 100vh;
    background-color: var(--color-page-bg);
    display: flex;
    flex-direction: column;
  }

  .sidebar {
    display: none;
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    padding: var(--space-6) var(--space-4);
    flex-direction: column;
    justify-content: space-between;
    gap: var(--space-6);
  }

  .sidebar-top {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .sidebar-brand {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    padding: 0 var(--space-2);
  }

  .sidebar-brand :global(.logo) {
    height: 1.95rem;
  }

  .brand-caption {
    font-size: 0.625rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--color-hero-muted);
  }

  .institution-badge {
    margin: 0 var(--space-1);
    padding: 0.45rem 0.7rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-hero-card);
    border: 1px solid var(--color-hero-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    color: var(--color-hero-text);
  }

  .institution-dot {
    width: 0.4rem;
    height: 0.4rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary);
    flex-shrink: 0;
  }

  .side-nav {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .nav-link {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    padding: 0.5625rem 0.75rem;
    border-radius: var(--radius-sm);
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--color-hero-muted);
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .nav-link:hover {
    color: var(--color-hero-text);
    background-color: var(--color-hero-card);
  }

  .nav-link.active {
    background-color: var(--color-primary);
    color: var(--color-primary-text);
    font-weight: 700;
  }

  .nav-link.active .nav-icon {
    color: var(--color-primary-text);
  }

  .nav-icon {
    width: 1.05rem;
    height: 1.05rem;
    display: inline-flex;
    flex-shrink: 0;
  }

  .sidebar-bottom {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .term-card {
    margin: 0 var(--space-1);
    padding: 0.75rem 0.85rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-card);
    border: 1px solid var(--color-hero-border);
    display: flex;
    flex-direction: column;
    gap: 0.18rem;
  }

  .term-eyebrow {
    font-size: 0.6rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--color-hero-muted);
  }

  .term-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-hero-text);
  }

  .term-meta {
    font-size: 0.7rem;
    color: var(--color-hero-muted);
  }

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
    font-size: 0.6875rem;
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

  .main-column {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .mobile-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-4) var(--space-5);
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .mobile-brand {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .mobile-brand :global(.logo) {
    height: 1.65rem;
  }

  .mobile-sub {
    font-size: var(--text-xs);
    color: var(--color-hero-muted);
  }

  .mobile-actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .avatar-initials {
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

  .desktop-topbar {
    display: none;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-4) var(--space-8);
    background-color: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
  }

  .course-info {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  .course-name {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .school-name {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .topbar-actions {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .sync-status {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.3rem 0.65rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-page-bg);
    border: 1px solid var(--color-border-subtle);
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--color-text-secondary);
  }

  .sync-dot {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-success);
  }

  .page-content {
    width: 100%;
    padding: var(--space-5) var(--space-4) 5.5rem;
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  .mobile-cta {
    display: block;
  }

  .bottom-nav {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 20;
    background-color: var(--color-hero-bg);
    border-top: 1px solid var(--color-hero-border);
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    padding: 0.5rem 0.25rem;
  }

  .bottom-link {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.2rem;
    font-size: 0.6875rem;
    color: var(--color-hero-muted);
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

  @media (min-width: 960px) {
    .app-shell {
      display: grid;
      grid-template-columns: 14.5rem minmax(0, 1fr);
      height: 100vh;
      height: 100dvh;
      overflow: hidden;
    }

    .sidebar {
      display: flex;
      height: 100%;
      overflow-y: auto;
      overscroll-behavior: none;
    }

    .main-column {
      height: 100%;
      overflow-y: auto;
      overscroll-behavior: none;
    }

    .mobile-header,
    .mobile-cta,
    .bottom-nav {
      display: none;
    }

    .desktop-topbar {
      display: flex;
    }

    .page-content {
      padding: var(--space-8);
    }
  }
</style>
