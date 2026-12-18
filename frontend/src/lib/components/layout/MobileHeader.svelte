<script lang="ts">
  import { SEMESTER_LABEL } from "@unisync/shared/semester";
  import NotificationsMenu from "$lib/components/layout/NotificationsMenu.svelte";
  import Avatar from "$lib/components/ui/Avatar.svelte";
  import BrandLogo from "$lib/components/ui/BrandLogo.svelte";

  interface Props {
    userName: string;
    userImage: string | null;
    roleLabel: string;
  }

  let { userName, userImage, roleLabel }: Props = $props();
</script>

<header class="mobile-header">
  <div class="mobile-brand">
    <BrandLogo theme="dark" />
    <span class="mobile-sub">{roleLabel}, {SEMESTER_LABEL}</span>
  </div>
  <div class="mobile-actions">
    <NotificationsMenu theme="dark" />
    <a class="mobile-avatar" href="/perfil" title={userName} aria-label="Perfil">
      <Avatar name={userName} image={userImage} />
    </a>
  </div>
</header>

<style>
  .mobile-header :focus-visible {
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

  @media (min-width: 960px) {
    .mobile-header {
      display: none;
    }
  }
</style>
