<script lang="ts">
  import type { Snippet } from "svelte";
  import AdminKpiGrid, { type AdminKpiItem } from "$lib/components/admin/AdminKpiGrid.svelte";

  interface Props {
    eyebrow: string;
    title: string;
    subtitle: string;
    kpiItems: AdminKpiItem[];
    kpiLabel: string;
    feedbackMessage: string | null;
    errorMessage: string | null;
    isLoading: boolean;
    loadingLabel: string;
    /** Conteúdo da página, mostrado quando os dados estão carregados. */
    children: Snippet;
  }

  let {
    eyebrow,
    title,
    subtitle,
    kpiItems,
    kpiLabel,
    feedbackMessage,
    errorMessage,
    isLoading,
    loadingLabel,
    children,
  }: Props = $props();
</script>

<div class="admin-page">
  <header class="hero">
    <p class="eyebrow">{eyebrow}</p>
    <h1 class="heading">{title}</h1>
    <p class="subtitle">{subtitle}</p>
  </header>

  <AdminKpiGrid items={kpiItems} ariaLabel={kpiLabel} />

  {#if feedbackMessage}
    <p class="banner is-success" role="status">{feedbackMessage}</p>
  {:else if errorMessage}
    <p class="banner is-error" role="alert">{errorMessage}</p>
  {/if}

  {#if isLoading}
    <section class="loading-card">
      <p class="loading-copy">{loadingLabel}</p>
    </section>
  {:else}
    {@render children()}
  {/if}
</div>

<style>
  .admin-page {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .hero {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .eyebrow {
    margin: 0;
    font-size: var(--text-eyebrow);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .heading {
    margin: 0;
    font-size: var(--text-page-title);
    font-weight: 800;
    letter-spacing: -0.025em;
    color: var(--color-text);
    line-height: 1.15;
  }

  .subtitle {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .banner {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    font-size: var(--text-xs);
    font-weight: 600;
  }

  .banner.is-success {
    background-color: var(--color-tint-green-bg);
    color: var(--color-tint-green-text);
    border: 1px solid var(--color-border);
  }

  .banner.is-error {
    background-color: var(--color-danger-bg);
    color: var(--color-danger);
    border: 1px solid var(--color-danger-border);
  }

  .loading-card {
    background-color: var(--color-surface);
    border: 0;
    border-top: 1px solid var(--color-rule);
    border-radius: 0;
    padding: var(--space-5) 0 0;
  }

  .loading-copy {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }
</style>
