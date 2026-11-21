<script lang="ts">
  import type { PreviewWeek } from "$lib/auth/constants";
  import type { SemesterWeekMeta } from "$lib/dashboard/timeline";
  import type { ProposalItem } from "$lib/proposals/data";

  interface Props {
    criticalWeek: PreviewWeek | null;
    criticalWeekMeta: SemesterWeekMeta | null;
    openProposal: ProposalItem | null;
    simulateProposal: boolean;
    onToggleSimulation: () => void;
  }

  let {
    criticalWeek,
    criticalWeekMeta,
    openProposal,
    simulateProposal,
    onToggleSimulation,
  }: Props = $props();
</script>

{#if criticalWeek || simulateProposal}
  <section
    class="alert-banner"
    class:is-resolved={simulateProposal && !criticalWeek}
    aria-label="Alerta de carga semanal"
  >
    <div class="alert-body">
      <div class="alert-title">
        {#if simulateProposal}
          <span>
            ✓ Simulação ativa: {openProposal?.unitAcronym ?? "UC"} movida para a semana
            {openProposal?.proposedWeek ?? 11}
          </span>
          <span class="alert-stamp">Simulação</span>
        {:else if criticalWeek && criticalWeekMeta}
          <span> ⚠ Semana {criticalWeek.week} crítica: {criticalWeek.count} avaliações </span>
          <span class="alert-stamp alert-stamp-danger">{criticalWeekMeta.range}</span>
        {/if}
      </div>
      <p class="alert-desc">
        {#if simulateProposal}
          A timeline abaixo mostra o impacto previsto caso a proposta seja aprovada.
        {:else if openProposal}
          Várias avaliações acumulam-se na mesma semana. Existe uma proposta aberta para aliviar a
          carga.
        {:else}
          Tens uma carga elevada nesta semana. Verifica as avaliações agendadas nas pistas abaixo.
        {/if}
      </p>
    </div>

    {#if openProposal}
      <div class="alert-actions">
        <button type="button" class="alert-btn alert-btn-primary" onclick={onToggleSimulation}>
          {simulateProposal ? "✕ Sair da simulação" : "⇄ Simular proposta na timeline"}
        </button>
        <a class="alert-btn" href="/avaliacoes">Ver votação →</a>
      </div>
    {/if}
  </section>
{/if}

<style>
  .alert-banner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: 0.875rem 1.125rem;
    border-radius: var(--radius-md);
    background-color: var(--color-alert-bg);
    border: 1px solid var(--color-alert-border);
    border-left: 3px solid var(--color-load-high-border);
    box-shadow: var(--shadow-tactile-md);
  }

  .alert-banner.is-resolved {
    border-left-color: var(--color-success);
  }

  .alert-body {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .alert-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .alert-stamp {
    padding: 0.15rem 0.5rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-family: var(--font-mono);
    font-size: 0.62rem;
    font-weight: 600;
    text-transform: uppercase;
  }

  .alert-stamp-danger {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
  }

  .alert-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .alert-actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .alert-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.45rem 0.8rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    box-shadow: var(--shadow-tactile-xs);
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--color-text);
    transition:
      transform var(--transition-fast),
      box-shadow var(--transition-fast),
      background-color var(--transition-fast);
  }

  .alert-btn:hover {
    transform: translateY(-1px);
    box-shadow: var(--shadow-tactile-sm);
  }

  .alert-btn-primary {
    background-color: var(--color-primary);
    border-color: var(--color-primary-border);
    box-shadow: var(--shadow-tactile-cta);
  }

  .alert-btn-primary:hover {
    background-color: var(--color-primary-hover);
  }
</style>
