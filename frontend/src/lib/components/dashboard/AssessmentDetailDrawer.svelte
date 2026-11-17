<script lang="ts">
import type { DashboardAssessment } from "$lib/dashboard/data";
import { getSemesterWeekMeta } from "$lib/dashboard/timeline";

interface Props {
  assessment: DashboardAssessment | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
  onContest: (id: string) => void;
}

let { assessment, onClose, onConfirm, onContest }: Props = $props();

function handleKeydown(event: KeyboardEvent) {
  if (assessment && event.key === "Escape") {
    onClose();
  }
}

const weekMeta = $derived(assessment ? getSemesterWeekMeta(assessment.week) : null);
</script>

<svelte:window onkeydown={handleKeydown} />

{#if assessment}
  <button
    type="button"
    class="drawer-backdrop"
    aria-label="Fechar detalhes da avaliação"
    onclick={onClose}
  ></button>

  <div class="drawer" role="dialog" aria-modal="true" aria-label={`Detalhes de ${assessment.title}`}>
    <div class="drawer-body">
      <div class="drawer-top">
        <span class="uc-stamp">{assessment.unitAcronym}</span>
        <button type="button" class="close-btn" onclick={onClose}>✕ Fechar</button>
      </div>

      <h3 class="drawer-title">{assessment.title}</h3>
      <p class="drawer-sub">{assessment.unitName} · {assessment.classScope}</p>

      <span class="status-pill status-{assessment.status}">{assessment.statusLabel}</span>

      <div class="kv-grid">
        <div class="kv-box">
          <span class="kv-label">Data</span>
          <strong class="kv-val">
            {assessment.day} {assessment.month.toLowerCase()}{assessment.time ? ` · ${assessment.time}` : ""}
          </strong>
        </div>
        <div class="kv-box">
          <span class="kv-label">Semana</span>
          <strong class="kv-val">Semana {assessment.week}</strong>
        </div>
        <div class="kv-box">
          <span class="kv-label">Peso na UC</span>
          <strong class="kv-val">{assessment.weight}%</strong>
        </div>
        <div class="kv-box">
          <span class="kv-label">Tipo</span>
          <strong class="kv-val">{assessment.type}</strong>
        </div>
      </div>

      {#if weekMeta}
        <p class="drawer-note">
          Agendada na semana {weekMeta.week} ({weekMeta.label}). Podes confirmar esta data para aumentar
          a confiança da turma ou contestá-la caso detetes conflito.
        </p>
      {/if}
    </div>

    <div class="drawer-actions">
      <button
        type="button"
        class="action-btn action-primary"
        onclick={() => onConfirm(assessment.id)}
      >
        ✓ Confirmar data (+1 colega)
      </button>
      <button
        type="button"
        class="action-btn action-danger"
        onclick={() => onContest(assessment.id)}
      >
        ! Contestar data
      </button>
    </div>
  </div>
{/if}

<style>
  .drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 50;
    border: none;
    background-color: var(--color-backdrop);
    backdrop-filter: blur(2px);
    padding: 0;
  }

  .drawer {
    position: fixed;
    top: var(--space-4);
    right: var(--space-4);
    bottom: var(--space-4);
    width: min(23.5rem, calc(100vw - 2rem));
    z-index: 60;
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-modal);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--space-5);
  }

  .drawer-body {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .drawer-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .uc-stamp {
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-primary-soft);
    color: var(--color-warning);
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 700;
  }

  .close-btn {
    padding: 0.35rem 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface-card);
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 600;
  }

  .close-btn:hover {
    background-color: var(--color-surface);
    border-color: var(--color-border-strong);
    color: var(--color-text);
  }

  .drawer-title {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 800;
    color: var(--color-text);
    line-height: 1.25;
  }

  .drawer-sub {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .status-pill {
    width: fit-content;
    padding: 0.25rem 0.6rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-mono);
    font-size: 0.66rem;
    font-weight: 600;
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
  }

  .status-contested {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
  }

  .status-pending {
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
  }

  .kv-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);
    margin-top: var(--space-2);
  }

  .kv-box {
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    padding: 0.65rem 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .kv-label {
    font-family: var(--font-mono);
    font-size: 0.6rem;
    text-transform: uppercase;
    color: var(--color-text-muted);
  }

  .kv-val {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .drawer-note {
    margin: var(--space-2) 0 0;
    padding: var(--space-3);
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.5;
  }

  .drawer-actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border-subtle);
  }

  .action-btn {
    width: 100%;
    padding: 0.65rem var(--space-4);
    border-radius: var(--radius-md);
    font-size: var(--text-xs);
    font-weight: 600;
    transition:
      transform var(--transition-fast),
      box-shadow var(--transition-fast),
      background-color var(--transition-fast);
  }

  .action-btn:hover {
    transform: translateY(-1px);
  }

  .action-primary {
    background-color: var(--color-primary);
    color: var(--color-primary-text);
    border: 1px solid var(--color-primary-border);
    box-shadow: var(--shadow-tactile-cta);
  }

  .action-primary:hover {
    background-color: var(--color-primary-hover);
  }

  .action-danger {
    background-color: var(--color-danger-bg);
    color: var(--color-load-high-text);
    border: 1px solid var(--color-danger-border);
  }
</style>
