<script lang="ts">
  import type { AssessmentStatus } from "$lib/dashboard/data";

  interface Props {
    day: string;
    month: string;
    title: string;
    meta: string;
    status: AssessmentStatus;
    unitAcronym?: string;
  }

  const STATUS_SUMMARY: Record<AssessmentStatus, { label: string; description: string }> = {
    official: {
      label: "Oficial",
      description: "Validada e confirmada como data oficial no calendário.",
    },
    confirmed: {
      label: "Confirmada",
      description: "Confirmada pela comunidade académica para esta turma.",
    },
    pending: {
      label: "Por confirmar",
      description: "Aguarda validação dos colegas ou confirmação do docente.",
    },
    contested: {
      label: "Contestada",
      description: "Marcada com divergência e a aguardar revisão da data.",
    },
  };

  let { day, month, title, meta, status, unitAcronym }: Props = $props();

  const statusInfo = $derived(STATUS_SUMMARY[status] ?? STATUS_SUMMARY.pending);
</script>

<div class="preview-card">
  <div class="preview-top">
    <div class="preview-date-box">
      <span class="preview-day">{day}</span>
      <span class="preview-month">{month}</span>
    </div>

    <div class="preview-info">
      <strong class="preview-title">{title}</strong>
      <span class="preview-meta">{meta}</span>
    </div>
  </div>

  <div class="preview-status-row">
    <span class="status-pill status-{status}">
      <span class="status-dot" aria-hidden="true"></span>
      <span>{statusInfo.label}</span>
    </span>
    {#if unitAcronym}
      <span class="uc-chip">{unitAcronym}</span>
    {/if}
  </div>

  <p class="preview-desc">{statusInfo.description}</p>
</div>

<style>
  .preview-card {
    padding: var(--space-4);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .preview-top {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-width: 0;
  }

  .preview-date-box {
    width: 3.1rem;
    padding: 0.45rem 0.35rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.1;
    flex-shrink: 0;
  }

  .preview-day {
    font-size: var(--text-base);
    font-weight: 800;
  }

  .preview-month {
    font-size: var(--text-2xs);
    font-weight: 700;
    color: var(--color-primary);
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
  }

  .preview-info {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .preview-title {
    font-size: var(--text-sm);
    font-weight: 750;
    color: var(--color-text);
    line-height: 1.3;
  }

  .preview-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.35;
  }

  .preview-status-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border-subtle);
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text-secondary);
  }

  .status-dot {
    width: 0.4375rem;
    height: 0.4375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-text-muted);
  }

  .status-pill.status-official {
    color: var(--color-tint-green-text);
  }

  .status-pill.status-official .status-dot {
    background-color: var(--color-success);
  }

  .status-pill.status-confirmed {
    color: var(--color-tint-blue-text);
  }

  .status-pill.status-confirmed .status-dot {
    background-color: var(--color-tint-blue-text);
  }

  .status-pill.status-pending {
    color: var(--color-warning);
  }

  .status-pill.status-pending .status-dot {
    background-color: var(--color-primary-active);
  }

  .status-pill.status-contested {
    color: var(--color-danger);
  }

  .status-pill.status-contested .status-dot {
    background-color: var(--color-danger);
  }

  .uc-chip {
    padding: 0.18rem 0.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary-soft);
    color: var(--color-primary-text);
    font-size: var(--text-2xs);
    font-weight: 800;
    font-family: var(--font-mono);
  }

  .preview-desc {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.5;
    color: var(--color-text-muted);
  }
</style>
