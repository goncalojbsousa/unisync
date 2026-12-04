<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import { page } from "$app/state";
  import { userHasRole } from "$lib/auth/roles";
  import DesktopSidebar from "$lib/components/layout/DesktopSidebar.svelte";
  import MobileChrome from "$lib/components/layout/MobileChrome.svelte";
  import {
    getSidebarSections,
    getVisibleNavItems,
    isNavItemActive,
  } from "$lib/components/layout/navigation";
  import TopBar, { type TopBarAction } from "$lib/components/layout/TopBar.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import { notificationsStore } from "$lib/notifications/store.svelte";
  import { getUserInitials } from "$lib/onboarding/catalog";

  interface Props {
    courseLabel: string;
    schoolLabel?: string;
    userName: string;
    userRoleLabel?: string;
    unitsCount: number;
    /** Número mostrado ao lado de "Avaliações" na sidebar (0 esconde). */
    assessmentsCount?: number;
    profileHref?: string;
    /** A página gere as próprias margens (ex.: painel lateral a toda a altura). */
    bleed?: boolean;
    /** Sem largura máxima (ex.: calendário). */
    wide?: boolean;
    onAddAssessment?: () => void;
    secondaryAction?: TopBarAction;
    children: Snippet;
  }

  let {
    courseLabel,
    schoolLabel = "Escola Superior de Tecnologia e Gestão",
    userName,
    userRoleLabel = "Estudante · UNIPVC",
    unitsCount,
    assessmentsCount = 0,
    profileHref = "/perfil",
    bleed = false,
    wide = false,
    onAddAssessment,
    secondaryAction,
    children,
  }: Props = $props();

  onMount(() => notificationsStore.connect());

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

<div class="app-shell">
  <DesktopSidebar
    sections={sidebarSections}
    {activePath}
    {assessmentsCount}
    {userName}
    {userRoleLabel}
    {profileHref}
    {isProfileActive}
    {unitsLabel}
  />

  <div class="main-column">
    <MobileChrome mode="header" {userName} {userInitials} {mobileRolePrefix} {profileHref} />

    <TopBar {courseLabel} {schoolLabel} {onAddAssessment} {secondaryAction} />

    <main class="page-content" class:bleed class:wide>
      <div class="mobile-cta">
        <Button size="lg" fullWidth onclick={onAddAssessment}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M8 3.5v9M3.5 8h9"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
            />
          </svg>
          <span>Adicionar avaliação</span>
        </Button>
        {#if secondaryAction}
          <Button variant="ghost" size="lg" fullWidth onclick={secondaryAction.onclick}>
            {secondaryAction.label}
          </Button>
        {/if}
      </div>

      {@render children()}
    </main>
  </div>

  <MobileChrome mode="bottom" items={visibleNavItems} {activePath} />
</div>

<style>
  .app-shell {
    min-height: 100vh;
    background-color: var(--color-page-bg);
    display: flex;
    flex-direction: column;
  }

  .main-column {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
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

  @media (min-width: 960px) {
    .app-shell {
      display: grid;
      grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
      height: 100vh;
      height: 100dvh;
      overflow: hidden;
    }

    .main-column {
      height: 100%;
      overflow-y: auto;
      overscroll-behavior: none;
    }

    .mobile-cta {
      display: none;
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
