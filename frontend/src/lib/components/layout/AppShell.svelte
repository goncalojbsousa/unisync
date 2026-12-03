<script lang="ts">
  import type { Snippet } from "svelte";
  import { page } from "$app/state";
  import { userHasRole } from "$lib/auth/roles";
  import NavIcon from "$lib/components/layout/NavIcon.svelte";
  import NotificationsMenu from "$lib/components/layout/NotificationsMenu.svelte";
  import {
    getSidebarSections,
    getVisibleNavItems,
    isNavItemActive,
  } from "$lib/components/layout/navigation";
  import SidebarUserMenu from "$lib/components/layout/SidebarUserMenu.svelte";
  import BrandLogo from "$lib/components/ui/BrandLogo.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import { getUserInitials } from "$lib/onboarding/catalog";

  interface Props {
    courseLabel: string;
    schoolLabel?: string;
    userName: string;
    userRoleLabel?: string;
    unitsCount: number;
    /** Número mostrado ao lado de "Avaliações" na sidebar (0 esconde). */
    assessmentsCount?: number;
    notificationsCount?: number;
    profileHref?: string;
    /** A página gere as próprias margens (ex.: painel lateral a toda a altura). */
    bleed?: boolean;
    /** Sem largura máxima (ex.: calendário). */
    wide?: boolean;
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
    assessmentsCount = 0,
    notificationsCount = 0,
    profileHref = "/perfil",
    bleed = false,
    wide = false,
    onAddAssessment,
    onOpenProposal,
    children,
  }: Props = $props();

  const canSeeTeacherView = $derived(userHasRole(page.data.user, "teacher", "admin"));
  const canSeeAdminView = $derived(userHasRole(page.data.user, "admin"));
  const visibleNavItems = $derived(getVisibleNavItems(canSeeTeacherView, canSeeAdminView));
  const sidebarSections = $derived(getSidebarSections(visibleNavItems));

  const activePath = $derived(page.url.pathname);
  const isProfileActive = $derived(isNavItemActive("perfil", activePath));
  const userInitials = $derived(getUserInitials(userName));
  const mobileRolePrefix = $derived(userRoleLabel.split("·")[0]?.trim() || "Estudante");
  const unitsLabel = $derived(`${unitsCount} ${unitsCount === 1 ? "UC ativa" : "UCs ativas"}`);
</script>

{#snippet plusIcon()}
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 3.5v9M3.5 8h9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
  </svg>
{/snippet}

<div class="app-shell">
  <aside class="sidebar">
    <a class="sidebar-brand" href="/">
      <BrandLogo theme="dark" />
      <span class="brand-caption">CALENDÁRIO COLABORATIVO</span>
    </a>

    <button type="button" class="institution" aria-label="Instituição: UNIPVC, ESTG">
      <span class="institution-dot" aria-hidden="true"></span>
      <span>UNIPVC · ESTG</span>
      <svg class="institution-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M4.5 6.5L8 10l3.5-3.5"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    {#each sidebarSections as section (section.id)}
      <nav class="nav-section" aria-label={section.title}>
        <span class="nav-section-title">{section.title}</span>
        {#each section.items as item (item.id)}
          {@const isActive = isNavItemActive(item.id, activePath)}
          <a
            class="nav-link"
            class:active={isActive}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
          >
            <span class="nav-icon" aria-hidden="true"> <NavIcon id={item.id} /> </span>
            <span>{item.label}</span>
            {#if item.id === "avaliacoes" && assessmentsCount > 0}
              <span class="nav-count num">{assessmentsCount}</span>
            {/if}
          </a>
        {/each}
      </nav>
    {/each}

    <div class="sidebar-bottom">
      <SidebarUserMenu {userName} {userRoleLabel} {profileHref} active={isProfileActive} />
      <div class="sidebar-foot" title={`1.º semestre · 15 semanas · ${unitsLabel}`}>
        <span>ANO 2025/26</span>
        <span class="foot-dot" role="img" aria-label="Semestre a decorrer"></span>
      </div>
    </div>
  </aside>

  <div class="main-column">
    <header class="mobile-header">
      <div class="mobile-brand">
        <BrandLogo theme="dark" />
        <span class="mobile-sub">{mobileRolePrefix}, 1.º semestre</span>
      </div>
      <div class="mobile-actions">
        <NotificationsMenu count={notificationsCount} theme="dark" />
        <a class="mobile-avatar" href={profileHref} title={userName} aria-label="Perfil">
          {userInitials}
        </a>
      </div>
    </header>

    <header class="desktop-topbar">
      <div class="crumb">
        <strong>{courseLabel}</strong>
        <span class="crumb-sep" aria-hidden="true">/</span>
        <span class="crumb-school">{schoolLabel}</span>
      </div>

      <div class="topbar-actions">
        <NotificationsMenu count={notificationsCount} theme="light" />
        {#if onOpenProposal}
          <Button variant="ghost" onclick={onOpenProposal}>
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
            <span>Abrir votação</span>
          </Button>
        {/if}
        <Button onclick={onAddAssessment}>
          {@render plusIcon()}
          <span>Adicionar avaliação</span>
        </Button>
      </div>
    </header>

    <main class="page-content" class:bleed class:wide>
      <div class="mobile-cta">
        <Button size="lg" fullWidth onclick={onAddAssessment}>
          {@render plusIcon()}
          <span>Adicionar avaliação</span>
        </Button>
        {#if onOpenProposal}
          <Button variant="ghost" size="lg" fullWidth onclick={onOpenProposal}>
            Abrir votação
          </Button>
        {/if}
      </div>

      {@render children()}
    </main>
  </div>

  <nav class="bottom-nav" aria-label="Navegação inferior">
    {#each visibleNavItems as item (item.id)}
      {@const isActive = isNavItemActive(item.id, activePath)}
      <a
        class="bottom-link"
        class:active={isActive}
        href={item.href}
        aria-current={isActive ? "page" : undefined}
      >
        <span class="bottom-icon" aria-hidden="true"> <NavIcon id={item.id} /> </span>
        <span>{item.shortLabel ?? item.label}</span>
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

  /* ---------- Sidebar grafite ---------- */
  .sidebar {
    display: none;
    flex-direction: column;
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .sidebar :focus-visible,
  .mobile-header :focus-visible,
  .bottom-nav :focus-visible {
    box-shadow: var(--focus-ring-dark);
  }

  .sidebar-brand {
    display: flex;
    flex-direction: column;
    gap: 0.5625rem;
    padding: 1.75rem var(--space-6) 1.375rem;
    border-bottom: 1px solid var(--color-hero-border);
  }

  .sidebar-brand :global(.logo) {
    height: 1.875rem;
  }

  .brand-caption,
  .nav-section-title,
  .sidebar-foot {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 500;
    letter-spacing: 0.14em;
    color: var(--color-hero-muted);
  }

  .institution {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    width: 100%;
    padding: var(--space-4) var(--space-6);
    border: 0;
    border-bottom: 1px solid var(--color-hero-border);
    background: none;
    color: var(--color-hero-text);
    font-size: 0.84375rem;
    font-weight: 700;
    text-align: left;
    transition: background-color var(--transition-fast);
  }

  .institution-dot,
  .foot-dot {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary);
    flex-shrink: 0;
  }

  .institution-chevron {
    width: 0.9375rem;
    height: 0.9375rem;
    margin-left: auto;
    color: var(--color-hero-muted);
  }

  .nav-section {
    display: flex;
    flex-direction: column;
    padding-top: 1.625rem;
  }

  .nav-section-title {
    padding: 0 var(--space-6) var(--space-3);
  }

  .nav-link {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-6) var(--space-3) 1.3125rem;
    border-left: 3px solid transparent;
    font-size: 0.90625rem;
    font-weight: 600;
    color: var(--color-hero-link);
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .nav-link.active {
    background-color: var(--color-hero-card);
    border-left-color: var(--color-primary);
    color: var(--color-hero-text);
    font-weight: 750;
  }

  .nav-icon {
    width: 1.125rem;
    height: 1.125rem;
    display: inline-flex;
    flex-shrink: 0;
  }

  .nav-count {
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-primary);
  }

  .sidebar-bottom {
    margin-top: auto;
    padding-top: var(--space-8);
  }

  .sidebar-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.9375rem var(--space-6);
    border-top: 1px solid var(--color-hero-border);
    letter-spacing: var(--tracking-label);
  }

  .foot-dot {
    background-color: var(--color-load-low);
  }

  @media (hover: hover) and (pointer: fine) {
    .nav-link:not(.active):hover,
    .institution:hover {
      background-color: var(--color-hero-hover);
      color: var(--color-hero-text);
    }
  }

  /* ---------- Coluna principal ---------- */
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

  .page-content {
    width: 100%;
    padding: var(--space-6) var(--space-5) 6.5rem;
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  .page-content.bleed {
    padding: 0;
    gap: 0;
  }

  .mobile-cta {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .page-content.bleed .mobile-cta {
    padding: var(--space-6) var(--space-5) 0;
  }

  /* ---------- Navegação inferior (telemóvel) ---------- */
  .bottom-nav {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 20;
    background-color: var(--color-hero-bg);
    border-top: 1px solid var(--color-hero-border);
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    padding: var(--space-2) var(--space-1) calc(var(--space-2) + env(safe-area-inset-bottom));
  }

  .bottom-link {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-1) 0;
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

  @media (min-width: 960px) {
    .app-shell {
      display: grid;
      grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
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
      padding: 2.75rem var(--space-12) 5rem;
      max-width: 80rem;
    }

    .page-content.wide {
      max-width: none;
      padding-top: 2.25rem;
    }

    .page-content.bleed {
      padding: 0;
      max-width: none;
      flex: 1;
    }
  }
</style>
