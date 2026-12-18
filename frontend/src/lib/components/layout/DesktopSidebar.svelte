<script lang="ts">
  import { ACTIVE_SEMESTER, SEMESTER_LABEL, SEMESTER_WEEKS } from "@unisync/shared/semester";
  import UnreadBadge from "$lib/components/chat/UnreadBadge.svelte";
  import NavIcon from "$lib/components/layout/NavIcon.svelte";
  import { isNavItemActive, type NavSection } from "$lib/components/layout/navigation";
  import SidebarUserMenu from "$lib/components/layout/SidebarUserMenu.svelte";
  import BrandLogo from "$lib/components/ui/BrandLogo.svelte";

  interface Props {
    sections: NavSection[];
    activePath: string;
    assessmentsCount: number;
    unreadMessages: number;
    userName: string;
    userImage: string | null;
    userRoleLabel: string;
    profileHref: string;
    isProfileActive: boolean;
    unitsLabel: string;
  }

  let {
    sections,
    activePath,
    assessmentsCount,
    unreadMessages,
    userName,
    userImage,
    userRoleLabel,
    profileHref,
    isProfileActive,
    unitsLabel,
  }: Props = $props();
</script>

<aside class="sidebar">
  <a class="sidebar-brand" href="/">
    <BrandLogo theme="dark" />
    <span class="brand-caption">CALENDÁRIO COLABORATIVO</span>
  </a>

  <div class="institution">
    <span class="institution-dot" aria-hidden="true"></span>
    <span>UNIPVC · ESTG</span>
  </div>

  {#each sections as section (section.id)}
    <nav class="nav-section" aria-label={section.title}>
      <span class="nav-section-title">{section.title}</span>
      {#each section.items as item (item.id)}
        {@const isActive = isNavItemActive(item.href, activePath)}
        <a
          class="nav-link"
          class:active={isActive}
          href={item.href}
          aria-current={isActive ? "page" : undefined}
        >
          <span class="nav-icon" aria-hidden="true"><NavIcon id={item.id} /></span>
          <span>{item.label}</span>
          {#if item.id === "avaliacoes" && assessmentsCount > 0}
            <span class="nav-count num">{assessmentsCount}</span>
          {/if}
          {#if item.id === "conversas"}
            <span class="nav-badge"><UnreadBadge count={unreadMessages} /></span>
          {/if}
        </a>
      {/each}
    </nav>
  {/each}

  <div class="sidebar-bottom">
    <SidebarUserMenu
      {userName}
      {userImage}
      {userRoleLabel}
      {profileHref}
      active={isProfileActive}
    />
    <div
      class="sidebar-foot"
      title={`${SEMESTER_LABEL} · ${SEMESTER_WEEKS} semanas · ${unitsLabel}`}
    >
      <span>ANO {ACTIVE_SEMESTER.academicYear}</span>
      <span class="foot-dot" role="img" aria-label="Semestre a decorrer"></span>
    </div>
  </div>
</aside>

<style>
  .sidebar {
    display: none;
    flex-direction: column;
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .sidebar :focus-visible {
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
    padding: var(--space-4) var(--space-6);
    border-bottom: 1px solid var(--color-hero-border);
    color: var(--color-hero-text);
    font-size: 0.84375rem;
    font-weight: 700;
    user-select: none;
  }

  .institution-dot,
  .foot-dot {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary);
    flex-shrink: 0;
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
    color: var(--color-primary);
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

  .nav-badge {
    margin-left: auto;
    display: inline-flex;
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
    .nav-link:not(.active):hover {
      background-color: var(--color-hero-hover);
      color: var(--color-hero-text);
    }
  }

  @media (min-width: 960px) {
    .sidebar {
      display: flex;
      height: 100%;
      overflow-y: auto;
      overscroll-behavior: none;
    }
  }
</style>
