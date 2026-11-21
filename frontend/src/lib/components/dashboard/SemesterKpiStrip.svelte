<script lang="ts">
  import type { PreviewWeek } from "$lib/auth/constants";

  interface Props {
    assessmentsCount: number;
    peakWeek: PreviewWeek;
    openProposalVotes: number;
    openProposalEligible: number | null;
  }

  let { assessmentsCount, peakWeek, openProposalVotes, openProposalEligible }: Props = $props();
</script>

<div class="kpi-strip" aria-label="Resumo do semestre">
  <div class="kpi-chip">
    <span class="k-label">
      <span class="kpi-dot" aria-hidden="true"></span>
      <span>Semestre</span>
    </span>
    <strong class="k-val">{assessmentsCount} aval.</strong>
  </div>

  <div class="kpi-chip" class:is-danger={peakWeek.count >= 4}>
    <span class="k-label">
      <span class="kpi-dot" aria-hidden="true"></span>
      <span>{peakWeek.count >= 4 ? "Semana crítica" : "Pico semanal"}</span>
    </span>
    <strong class="k-val">
      S{String(peakWeek.week).padStart(2, "0")} · {peakWeek.count} aval.
    </strong>
  </div>

  {#if openProposalEligible !== null}
    <div class="kpi-chip is-amber">
      <span class="k-label">
        <span class="kpi-dot" aria-hidden="true"></span>
        <span>Votação ativa</span>
      </span>
      <strong class="k-val">{openProposalVotes} / {openProposalEligible}</strong>
    </div>
  {/if}
</div>

<style>
  .kpi-strip {
    display: inline-flex;
    align-items: stretch;
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-tactile-md);
    overflow: hidden;
  }

  .kpi-chip {
    padding: 0.5625rem 1rem;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.125rem;
    min-width: 6.75rem;
  }

  .kpi-chip + .kpi-chip {
    border-left: 1px solid var(--color-border-subtle);
  }

  .k-label {
    font-size: 0.66rem;
    font-weight: 600;
    color: var(--color-text-muted);
    display: inline-flex;
    align-items: center;
    gap: 0.3125rem;
  }

  .kpi-dot {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-border-strong);
    flex-shrink: 0;
  }

  .kpi-chip.is-danger {
    background-color: var(--color-danger-bg);
  }

  .kpi-chip.is-danger .kpi-dot {
    background-color: var(--color-danger);
  }

  .kpi-chip.is-amber .kpi-dot {
    background-color: var(--color-primary);
  }

  .k-val {
    font-family: var(--font-mono);
    font-size: 0.92rem;
    font-weight: 700;
    color: var(--color-text);
    letter-spacing: -0.02em;
  }

  .kpi-chip.is-danger .k-val {
    color: var(--color-load-high-text);
  }
</style>
