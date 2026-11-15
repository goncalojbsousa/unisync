<script lang="ts">
import type { Snippet } from "svelte";
import { goto } from "$app/navigation";
import { page } from "$app/state";
import { logoutSession } from "$lib/auth/service";
import BrandLogo from "$lib/components/ui/BrandLogo.svelte";
import Button from "$lib/components/ui/Button.svelte";

interface Props {
  courseLabel: string;
  schoolLabel?: string;
  userName: string;
  userRoleLabel?: string;
  unitsCount: number;
  notificationsCount?: number;
  profileHref?: string;
  onAddAssessment?: () => void;
  children: Snippet;
}

let {
  courseLabel,
  schoolLabel = "Escola Superior de Tecnologia e Gestão",
  userName,
  userRoleLabel = "Estudante · UNIPVC",
  unitsCount,
  notificationsCount = 0,
  profileHref = "/onboarding",
  onAddAssessment,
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
  { id: "propostas", label: "Propostas", href: "/#proposta" },
  { id: "notificacoes", label: "Notificações", href: "/#avaliacoes" },
  { id: "docente", label: "Vista docente", href: "/#carga" },
  { id: "perfil", label: "Perfil", href: "/onboarding" },
] as const;

const activePath = $derived(page.url.pathname);
const userInitials = $derived(
  userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "US"
);
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleWindowKeydown} />

<div class="app-shell">
  <!-- Sidebar escura (desktop) -->
  <aside class="sidebar">
    <div class="sidebar-top">
      <a class="sidebar-brand" href="/">
        <BrandLogo theme="dark" />
        <span class="brand-caption">CALENDÁRIO COLABORATIVO</span>
      </a>

      <span class="institution-badge">UNIPVC</span>

      <nav class="side-nav" aria-label="Navegação principal">
        {#each navItems.filter((item) => item.id !== "perfil") as item (item.id)}
          {@const isActive = item.id === "calendario" && activePath === "/"}
          <a class="nav-link" class:active={isActive} href={item.href}>
            <span class="nav-icon" aria-hidden="true">
              {#if item.id === "calendario"}
                <svg viewBox="0 0 20 20" fill="none">
                  <rect x="3" y="3" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
                  <rect x="11" y="3" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
                  <rect x="3" y="11" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
                  <rect x="11" y="11" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
                </svg>
              {:else if item.id === "propostas"}
                <svg viewBox="0 0 20 20" fill="none">
                  <rect x="4" y="3" width="12" height="14" rx="2" stroke="currentColor" stroke-width="1.6" />
                  <path d="M7.5 10L9.2 11.7L12.8 8.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              {:else if item.id === "notificacoes"}
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M10 3.5C7.5 3.5 5.5 5.5 5.5 8V11.5L4 13.5H16L14.5 11.5V8C14.5 5.5 12.5 3.5 10 3.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
                  <path d="M8.5 15.8C8.9 16.5 9.4 16.8 10 16.8C10.6 16.8 11.1 16.5 11.5 15.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                </svg>
              {:else if item.id === "docente"}
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M10 4L17 7.5L10 11L3 7.5L10 4Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
                  <path d="M6 9.5V13C6 14.4 7.8 15.5 10 15.5C12.2 15.5 14 14.4 14 13V9.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                </svg>
              {:else}
                <svg viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="7" r="3" stroke="currentColor" stroke-width="1.6" />
                  <path d="M4.5 16.2C5.4 13.5 7.4 12.2 10 12.2C12.6 12.2 14.6 13.5 15.5 16.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                </svg>
              {/if}
            </span>
            <span>{item.label}</span>
            {#if item.id === "notificacoes" && notificationsCount > 0}
              <span class="nav-count">{notificationsCount}</span>
            {/if}
          </a>
        {/each}
      </nav>

      <div class="term-card">
        <span class="term-eyebrow">ANO LETIVO 2025/26</span>
        <strong class="term-title">1.º semestre</strong>
        <span class="term-meta">15 semanas · {unitsCount} UCs</span>
      </div>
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
  </aside>

  <!-- Coluna principal -->
  <div class="main-column">
    <!-- Cabeçalho mobile escuro -->
    <header class="mobile-header">
      <div class="mobile-brand">
        <BrandLogo theme="dark" />
        <span class="mobile-sub">Estudante · 1.º semestre</span>
      </div>
      <span class="avatar-initials" aria-label={userName}>{userInitials}</span>
    </header>

    <!-- Cabeçalho desktop claro -->
    <header class="desktop-topbar">
      <div class="course-info">
        <strong class="course-name">{courseLabel}</strong>
        <span class="school-name">{schoolLabel}</span>
      </div>

      <div class="topbar-actions">
        <span class="sync-status">Atualizado agora</span>
        <Button onclick={onAddAssessment}>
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
      {@const isActive = item.id === "calendario" && activePath === "/"}
      <a class="bottom-link" class:active={isActive} href={item.href}>
        <span class="bottom-icon" aria-hidden="true">
          {#if item.id === "calendario"}
            <svg viewBox="0 0 20 20" fill="none">
              <rect x="3" y="3" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
              <rect x="11" y="3" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
              <rect x="3" y="11" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
              <rect x="11" y="11" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
            </svg>
          {:else if item.id === "propostas"}
            <svg viewBox="0 0 20 20" fill="none">
              <rect x="4" y="3" width="12" height="14" rx="2" stroke="currentColor" stroke-width="1.6" />
              <path d="M7.5 10L9.2 11.7L12.8 8.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          {:else if item.id === "notificacoes"}
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M10 3.5C7.5 3.5 5.5 5.5 5.5 8V11.5L4 13.5H16L14.5 11.5V8C14.5 5.5 12.5 3.5 10 3.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
            </svg>
          {:else if item.id === "docente"}
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M10 4L17 7.5L10 11L3 7.5L10 4Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
              <path d="M6 9.5V13C6 14.4 7.8 15.5 10 15.5C12.2 15.5 14 14.4 14 13V9.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
          {:else}
            <svg viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="7" r="3" stroke="currentColor" stroke-width="1.6" />
              <path d="M4.5 16.2C5.4 13.5 7.4 12.2 10 12.2C12.6 12.2 14.6 13.5 15.5 16.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
          {/if}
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
    margin: 0 var(--space-2);
    padding: 0.55rem 0.75rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-hero-border);
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--color-hero-text);
  }

  .side-nav {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .nav-link {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: 0.65rem 0.75rem;
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    font-weight: 500;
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
    background-color: var(--color-hero-card);
    color: var(--color-hero-text);
    font-weight: 700;
  }

  .nav-link.active .nav-icon {
    color: var(--color-primary);
  }

  .nav-icon {
    width: 1.125rem;
    height: 1.125rem;
    display: inline-flex;
    flex-shrink: 0;
  }

  .nav-count {
    margin-left: auto;
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-hero-muted);
  }

  .term-card {
    margin: var(--space-2) var(--space-2) 0;
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-hero-card);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .term-eyebrow {
    font-size: 0.625rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    color: var(--color-hero-muted);
  }

  .term-title {
    font-size: var(--text-sm);
    color: var(--color-hero-text);
  }

  .term-meta {
    font-size: var(--text-xs);
    color: var(--color-hero-muted);
  }

  .user-menu-anchor {
    position: relative;
    margin: 0 var(--space-1);
  }

  .user-card {
    width: 100%;
    text-align: left;
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: 0.6rem 0.7rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-card);
    border: 1px solid var(--color-hero-border);
    color: var(--color-hero-text);
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .user-card:hover,
  .user-card.open {
    border-color: var(--color-primary);
  }

  .user-avatar {
    width: 2.1rem;
    height: 2.1rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-hero-bg);
    border: 1.5px solid var(--color-primary);
    color: var(--color-primary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.6875rem;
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
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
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
    gap: var(--space-4);
  }

  .sync-status {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .page-content {
    width: 100%;
    max-width: 72rem;
    margin: 0 auto;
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
    grid-template-columns: repeat(5, minmax(0, 1fr));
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
    }

    .sidebar {
      display: flex;
      position: sticky;
      top: 0;
      height: 100vh;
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
