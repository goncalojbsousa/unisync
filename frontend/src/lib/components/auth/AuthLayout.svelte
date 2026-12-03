<script lang="ts">
  import type { Snippet } from "svelte";
  import BrandLogo from "$lib/components/ui/BrandLogo.svelte";
  import SemesterPreviewCard from "./SemesterPreviewCard.svelte";

  interface Props {
    title: string;
    subtitle: string;
    compact?: boolean;
    heroEyebrow?: string;
    heroHeading?: string;
    heroSubtitle?: string;
    heroCard?: Snippet;
    children: Snippet;
    footer?: Snippet;
  }

  let {
    title,
    subtitle,
    compact = false,
    heroEyebrow = "MENOS SURPRESAS. MAIS EQUILÍBRIO.",
    heroHeading = "O semestre é de todos.",
    heroSubtitle = "Planeia as avaliações com a tua turma.",
    heroCard,
    children,
    footer,
  }: Props = $props();
</script>

<div class="auth-shell">
  <!-- Painel esquerdo institucional (visível em desktop) -->
  <aside class="hero-panel">
    <div class="hero-inner">
      <span class="institution-badge hero-badge">UNIPVC</span>

      <div class="hero-copy">
        <p class="hero-eyebrow">{heroEyebrow}</p>
        <h2 class="hero-heading">{heroHeading}</h2>
        <p class="hero-subtitle">{heroSubtitle}</p>
      </div>

      {#if heroCard}
        {@render heroCard()}
      {:else}
        <SemesterPreviewCard />
      {/if}

      <p class="hero-footnote">UNIPVC · Comunidade académica</p>
    </div>
  </aside>

  <!-- Painel direito com formulário -->
  <main class="form-panel" class:compact>
    <div class="form-container">
      <header class="form-header">
        <BrandLogo subtitle="Calendário colaborativo de avaliações" />

        <span class="community-pill">PARA A COMUNIDADE UNIPVC</span>

        <div class="heading-group">
          <h1 class="form-title">{title}</h1>
          <p class="form-subtitle">{subtitle}</p>
        </div>
      </header>

      <div class="form-body">
        {@render children()}
      </div>

      {#if footer}
        <footer class="form-footer">
          {@render footer()}
        </footer>
      {/if}

      <div class="mobile-institution">
        <span class="institution-badge mobile-badge">UNIPVC</span>
      </div>
    </div>
  </main>
</div>

<style>
  .auth-shell {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 1fr;
    background-color: var(--color-bg);
  }

  /* Painel esquerdo (oculto em telemóvel) */
  .hero-panel {
    display: none;
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    padding: var(--space-10);
  }

  .hero-inner {
    width: 100%;
    max-width: 34rem;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--space-6);
    min-height: 100%;
  }

  .institution-badge {
    display: inline-flex;
    align-items: center;
    width: fit-content;
    min-width: 8.5rem;
    padding: 0.625rem 0.875rem;
    border-radius: var(--radius-sm);
    font-size: var(--text-xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
  }

  .hero-badge {
    border: 1px solid var(--color-hero-border);
    color: var(--color-hero-text);
  }

  .hero-copy {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .hero-eyebrow {
    margin: 0;
    font-size: var(--text-xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-primary);
  }

  .hero-heading {
    margin: 0;
    font-size: var(--text-3xl);
    font-weight: 800;
    line-height: 1.12;
    letter-spacing: -0.025em;
  }

  .hero-subtitle {
    margin: 0;
    font-size: var(--text-base);
    color: var(--color-hero-muted);
  }

  .hero-footnote {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-hero-muted);
  }

  /* Painel direito (formulário) */
  .form-panel {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    padding: var(--space-8) var(--space-6);
  }

  .form-container {
    width: 100%;
    max-width: 28rem;
    margin: auto 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  .form-header {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-5);
  }

  .community-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.375rem 0.75rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface-muted);
    color: var(--color-text);
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
  }

  .heading-group {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .form-title {
    margin: 0;
    font-size: var(--text-2xl);
    font-weight: 800;
    line-height: 1.18;
    letter-spacing: -0.02em;
    color: var(--color-text);
  }

  .form-subtitle {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .form-body {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .form-footer {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: var(--space-3);
  }

  .mobile-institution {
    display: flex;
    justify-content: center;
    margin-top: var(--space-2);
  }

  .mobile-badge {
    border: 1px solid var(--color-border);
    color: var(--color-text);
  }

  /* Modo compacto (formulário de registo sem scroll em desktop) */
  .form-panel.compact {
    --control-height: 2.2rem;
    padding: var(--space-4) var(--space-5);
  }

  .form-panel.compact .form-container {
    max-width: 29rem;
    gap: var(--space-3);
  }

  .form-panel.compact .form-header {
    gap: var(--space-3);
  }

  .form-panel.compact .heading-group {
    gap: 0.25rem;
  }

  .form-panel.compact .form-title {
    font-size: 1.45rem;
  }

  .form-panel.compact :global(.logo) {
    height: 1.9rem;
  }

  .form-panel.compact .form-subtitle {
    font-size: var(--text-xs);
  }

  .form-panel.compact .community-pill {
    padding: 0.25rem 0.6rem;
    font-size: var(--text-2xs);
  }

  .form-panel.compact :global(.field) {
    gap: 0.2rem;
  }

  .form-panel.compact :global(.label) {
    font-size: var(--text-xs);
  }

  .form-panel.compact :global(.input),
  .form-panel.compact :global(.select) {
    font-size: 0.8125rem;
    padding-left: 0.75rem;
  }

  .form-panel.compact :global(.message) {
    font-size: var(--text-2xs);
  }

  @media (min-width: 960px) {
    .auth-shell {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }

    .hero-panel {
      display: flex;
    }

    .form-panel {
      padding: var(--space-10);
    }

    .form-panel.compact {
      padding: var(--space-4) var(--space-8);
    }

    .mobile-institution {
      display: none;
    }
  }
</style>
