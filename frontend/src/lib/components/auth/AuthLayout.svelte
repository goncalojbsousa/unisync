<script lang="ts">
import type { Snippet } from "svelte";
import BrandLogo from "$lib/components/ui/BrandLogo.svelte";
import SemesterPreviewCard from "./SemesterPreviewCard.svelte";

interface Props {
  title: string;
  subtitle: string;
  children: Snippet;
  footer?: Snippet;
}

let { title, subtitle, children, footer }: Props = $props();
</script>

<div class="auth-shell">
  <!-- Painel esquerdo institucional (visível em desktop) -->
  <aside class="hero-panel">
    <div class="hero-inner">
      <span class="institution-badge hero-badge">UNIPVC</span>

      <div class="hero-copy">
        <p class="hero-eyebrow">MENOS SURPRESAS. MAIS EQUILÍBRIO.</p>
        <h2 class="hero-heading">O semestre é de todos.</h2>
        <p class="hero-subtitle">Planeia as avaliações com a tua turma.</p>
      </div>

      <SemesterPreviewCard />

      <p class="hero-footnote">UNIPVC · Comunidade académica</p>
    </div>
  </aside>

  <!-- Painel direito com formulário -->
  <main class="form-panel">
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

      <a class="support-link" href="mailto:suporte@ipvc.pt">
        Precisas de ajuda? Contacta o suporte <span aria-hidden="true">↗</span>
      </a>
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
    padding: var(--space-12) var(--space-10);
  }

  .hero-inner {
    width: 100%;
    max-width: 34rem;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--space-8);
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
    letter-spacing: 0.04em;
  }

  .hero-badge {
    border: 1px solid var(--color-hero-border);
    color: var(--color-hero-text);
  }

  .hero-copy {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .hero-eyebrow {
    margin: 0;
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.06em;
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
    align-items: flex-start;
    padding: var(--space-8) var(--space-6) var(--space-12);
  }

  .form-container {
    width: 100%;
    max-width: 28rem;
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
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.05em;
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
    gap: var(--space-3);
  }

  .mobile-institution {
    display: block;
    margin-top: var(--space-2);
  }

  .mobile-badge {
    border: 1px solid var(--color-border);
    color: var(--color-text);
  }

  .support-link {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    width: fit-content;
  }

  .support-link:hover {
    text-decoration: underline;
  }

  @media (min-width: 960px) {
    .auth-shell {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }

    .hero-panel {
      display: flex;
    }

    .form-panel {
      align-items: center;
      padding: var(--space-12) var(--space-10);
    }

    .mobile-institution {
      display: none;
    }
  }
</style>
