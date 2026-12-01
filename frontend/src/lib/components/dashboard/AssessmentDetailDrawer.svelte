<script lang="ts">
  import Button from "$lib/components/ui/Button.svelte";
  import {
    type DashboardAssessment,
    formatAssessmentDateParts,
    getLoadLevel,
    getLoadLevelLabel,
  } from "$lib/dashboard/data";
  import { getSemesterWeekMeta } from "$lib/dashboard/timeline";

  interface Props {
    assessment: DashboardAssessment | null;
    weekCount?: number;
    onClose: () => void;
    onConfirm: (id: string) => void;
    onContest: (id: string) => void;
  }

  let { assessment, weekCount = 1, onClose, onConfirm, onContest }: Props = $props();

  function handleKeydown(event: KeyboardEvent) {
    if (assessment && event.key === "Escape") {
      onClose();
    }
  }

  const weekMeta = $derived(assessment ? getSemesterWeekMeta(assessment.week) : null);
  const dateParts = $derived(assessment ? formatAssessmentDateParts(assessment.date) : null);
  const loadLevel = $derived(getLoadLevel(weekCount));
  const loadLabel = $derived(getLoadLevelLabel(loadLevel));

  const sourceLabel = $derived.by(() => {
    if (!assessment) return "";
    if (assessment.status === "official") return "Oficial (docente)";
    if (assessment.sourceKind === "moodle") return "Link Moodle";
    if (assessment.sourceKind === "photo") return "Foto do slide";
    return "Dito na aula";
  });

  const statusDescription = $derived.by(() => {
    if (!assessment) return "";
    if (assessment.status === "official") {
      return "Data confirmada oficialmente pelo docente da unidade curricular.";
    }
    if (assessment.status === "confirmed") {
      return "Data confirmada por colegas da turma. Podes reforçar a confirmação ou contestar caso exista alteração.";
    }
    if (assessment.status === "contested") {
      return "Esta data foi contestada por colegas. Verifica a fonte ou confirma se já foi atualizada.";
    }
    return "Data submetida por um colega e ainda por confirmar. Confirma para aumentar a confiança da turma.";
  });

  const isSourceUrl = $derived(
    Boolean(
      assessment &&
        assessment.sourceKind === "moodle" &&
        /^https?:\/\//i.test(assessment.sourceValue.trim())
    )
  );
</script>

<svelte:window onkeydown={handleKeydown} />

{#if assessment}
  <button
    type="button"
    class="drawer-backdrop"
    aria-label="Fechar detalhes da avaliação"
    onclick={onClose}
  ></button>

  <div
    class="drawer"
    role="dialog"
    aria-modal="true"
    aria-label={`Detalhes de ${assessment.title}`}
  >
    <header class="drawer-header">
      <div class="header-top">
        <span class="header-kicker">DETALHES DA AVALIAÇÃO</span>

        <button type="button" class="close-btn" aria-label="Fechar" onclick={onClose}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M4 4L12 12M12 4L4 12"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>

      <div class="header-identity">
        <div class="date-box" aria-hidden="true">
          <span class="date-day">{assessment.day}</span>
          <span class="date-month">{assessment.month}</span>
        </div>

        <div class="header-copy">
          <h3 class="drawer-title">{assessment.title}</h3>
          <p class="drawer-sub">{assessment.unitName}</p>
        </div>
      </div>
    </header>

    <div class="drawer-body">
      <div class="status-banner status-{assessment.status}">
        <div class="status-title-row">
          <span class="status-dot" aria-hidden="true"></span>
          <strong class="status-title">{assessment.statusLabel}</strong>
        </div>
        <p class="status-desc">{statusDescription}</p>
      </div>

      <section class="info-section" aria-label="Informação geral">
        <span class="section-kicker">INFORMAÇÃO GERAL</span>

        <dl class="details-list">
          <div class="detail-row">
            <span class="detail-icon icon-blue" aria-hidden="true">
              <svg viewBox="0 0 18 18" fill="none">
                <rect
                  x="2.5"
                  y="3.75"
                  width="13"
                  height="11.5"
                  rx="2"
                  stroke="currentColor"
                  stroke-width="1.4"
                />
                <path d="M2.5 7.25H15.5" stroke="currentColor" stroke-width="1.4" />
                <path
                  d="M6 2.25V4.75M12 2.25V4.75"
                  stroke="currentColor"
                  stroke-width="1.4"
                  stroke-linecap="round"
                />
              </svg>
            </span>
            <div class="detail-copy">
              <dt class="detail-label">DATA E PERÍODO</dt>
              <dd class="detail-value strong">
                {dateParts ? `${dateParts.weekday}, ` : ""}{assessment.day}
                {assessment.month.toLowerCase()}{assessment.time ? ` · ${assessment.time}` : ""}
              </dd>
              {#if weekMeta}
                <dd class="detail-sub">Semana {weekMeta.week} · {weekMeta.label}</dd>
              {/if}
            </div>
          </div>

          <div class="detail-row">
            <span class="detail-icon icon-amber" aria-hidden="true">
              <svg viewBox="0 0 18 18" fill="none">
                <rect
                  x="3.25"
                  y="2.75"
                  width="11.5"
                  height="12.5"
                  rx="2"
                  stroke="currentColor"
                  stroke-width="1.4"
                />
                <path
                  d="M6 6.75H12M6 9.5H12M6 12.25H9.5"
                  stroke="currentColor"
                  stroke-width="1.4"
                  stroke-linecap="round"
                />
              </svg>
            </span>
            <div class="detail-copy">
              <dt class="detail-label">TIPO E AVALIAÇÃO</dt>
              <dd class="detail-value strong">{assessment.type}</dd>
              <dd class="detail-sub">
                {assessment.weight}% na classificação final de {assessment.unitAcronym}
              </dd>
            </div>
          </div>

          <div class="detail-row">
            <span class="detail-icon icon-teal" aria-hidden="true">
              <svg viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="6.25" r="2.25" stroke="currentColor" stroke-width="1.4" />
                <path
                  d="M4.25 14.5C5 12.2 6.8 11 9 11C11.2 11 13 12.2 13.75 14.5"
                  stroke="currentColor"
                  stroke-width="1.4"
                  stroke-linecap="round"
                />
              </svg>
            </span>
            <div class="detail-copy">
              <dt class="detail-label">TURMA ABRANGIDA</dt>
              <dd class="detail-value strong">{assessment.classScope}</dd>
            </div>
          </div>

          {#if assessment.sourceValue}
            <div class="detail-row">
              <span class="detail-icon icon-purple" aria-hidden="true">
                <svg viewBox="0 0 18 18" fill="none">
                  <path
                    d="M7.5 10.5L10.5 7.5M6.25 13.25L4.75 14.75A2.12 2.12 0 0 1 1.75 11.75L3.25 10.25M11.75 4.75L13.25 3.25A2.12 2.12 0 1 1 16.25 6.25L14.75 7.75"
                    stroke="currentColor"
                    stroke-width="1.4"
                    stroke-linecap="round"
                  />
                </svg>
              </span>
              <div class="detail-copy">
                <dt class="detail-label">FONTE · {sourceLabel.toUpperCase()}</dt>
                {#if isSourceUrl}
                  <dd class="detail-value">
                    <a
                      class="source-link"
                      href={assessment.sourceValue}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {assessment.sourceValue}
                    </a>
                  </dd>
                {:else}
                  <dd class="detail-value">{assessment.sourceValue}</dd>
                {/if}
              </div>
            </div>
          {/if}
        </dl>
      </section>

      <div class="week-load-card load-{loadLevel}">
        <div class="week-load-top">
          <span class="week-load-kicker">CARGA DA SEMANA {assessment.week}</span>
          <span class="week-load-badge">
            {weekCount} {weekCount === 1 ? "aval." : "aval."} · {loadLabel}
          </span>
        </div>

        <div class="load-segments" aria-hidden="true">
          {#each [1, 2, 3, 4] as step (step)}
            <span class="load-seg" class:is-filled={weekCount >= step}></span>
          {/each}
        </div>

        <p class="week-load-desc">
          {#if weekCount <= 1}
            Esta é a única avaliação registada na semana {assessment.week}.
          {:else}
            Existem {weekCount} avaliações registadas na semana {assessment.week}.
          {/if}
        </p>
      </div>
    </div>

    <footer class="drawer-actions">
      <Button size="sm" fullWidth onclick={() => onConfirm(assessment.id)}>
        <svg class="btn-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M3.5 8.5L6.5 11.5L12.5 4.5"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>Confirmar data</span>
      </Button>

      <Button variant="danger" size="sm" fullWidth onclick={() => onContest(assessment.id)}>
        <svg class="btn-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.4" />
          <path
            d="M8 5.25V8.5M8 10.75H8.01"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          />
        </svg>
        <span>Contestar data</span>
      </Button>
    </footer>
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
    top: 0;
    right: 0;
    bottom: 0;
    height: 100vh;
    height: 100dvh;
    width: min(25rem, 100vw);
    z-index: 60;
    background-color: var(--color-surface);
    border-left: 1px solid var(--color-border);
    box-shadow: var(--shadow-modal);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .drawer-header {
    padding: var(--space-5);
    background-color: var(--color-bg-subtle);
    border-bottom: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .header-kicker,
  .section-kicker {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .close-btn {
    width: 1.9rem;
    height: 1.9rem;
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast);
  }

  .close-btn:hover {
    background-color: var(--color-surface-card);
    border-color: var(--color-border-strong);
    color: var(--color-text);
  }

  .close-btn svg {
    width: 0.85rem;
    height: 0.85rem;
  }

  .header-identity {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .date-box {
    width: 3rem;
    height: 3rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    line-height: 1.05;
    flex-shrink: 0;
  }

  .date-day {
    font-size: var(--text-base);
    font-weight: 800;
  }

  .date-month {
    font-size: var(--text-2xs);
    font-weight: 700;
    color: var(--color-primary);
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
  }

  .header-copy {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .drawer-title {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--color-text);
    line-height: 1.2;
  }

  .drawer-sub {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.35;
  }

  .drawer-body {
    flex: 1;
    padding: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    overflow-y: auto;
  }

  .status-banner {
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    border-left: 3px solid var(--color-border-strong);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .status-banner.status-confirmed,
  .status-banner.status-official {
    border-left-color: var(--color-success);
    color: var(--color-tint-green-text);
  }

  .status-banner.status-pending {
    border-left-color: var(--color-primary);
    color: var(--color-load-medium-text);
  }

  .status-banner.status-contested {
    border-left-color: var(--color-danger);
    color: var(--color-load-high-text);
  }

  .status-title-row {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  .status-dot {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: var(--radius-pill);
    background-color: currentColor;
    flex-shrink: 0;
  }

  .status-title {
    font-size: var(--text-xs);
    font-weight: 800;
  }

  .status-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.45;
  }

  .info-section {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .details-list {
    margin: 0;
    display: flex;
    flex-direction: column;
  }

  .detail-row {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    padding: 0.65rem 0;
    border-bottom: 1px solid var(--color-border-hairline);
  }

  .detail-row:first-child {
    padding-top: 0;
  }

  .detail-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .detail-icon {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-sm);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 0.1rem;
  }

  .detail-icon svg {
    width: 1rem;
    height: 1rem;
  }

  .icon-blue {
    background-color: var(--color-tint-blue-bg);
    color: var(--color-tint-blue-text);
  }

  .icon-amber {
    background-color: var(--color-tint-amber-bg);
    color: var(--color-tint-amber-text);
  }

  .icon-teal {
    background-color: var(--color-tint-teal-bg);
    color: var(--color-tint-teal-text);
  }

  .icon-purple {
    background-color: var(--color-tint-purple-bg);
    color: var(--color-tint-purple-text);
  }

  .detail-copy {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
  }

  .detail-label {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .detail-value {
    margin: 0;
    font-size: 0.84rem;
    color: var(--color-text);
    word-break: break-word;
  }

  .detail-value.strong {
    font-weight: 700;
  }

  .detail-sub {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .source-link {
    color: var(--color-tint-blue-text);
    text-decoration: underline;
    word-break: break-all;
  }

  .week-load-card {
    margin-top: auto;
    padding: 0.85rem 1rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .week-load-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .week-load-kicker {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .week-load-badge {
    padding: 0.14rem 0.55rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .week-load-card.load-medium .week-load-badge {
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
  }

  .week-load-card.load-high .week-load-badge {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
  }

  .load-segments {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.3rem;
  }

  .load-seg {
    height: 0.3rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-border);
  }

  .week-load-card.load-low .load-seg.is-filled {
    background-color: var(--color-text);
  }

  .week-load-card.load-medium .load-seg.is-filled {
    background-color: var(--color-primary);
  }

  .week-load-card.load-high .load-seg.is-filled {
    background-color: var(--color-danger);
  }

  .week-load-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.4;
  }

  .drawer-actions {
    padding: var(--space-4) var(--space-5);
    border-top: 1px solid var(--color-border-hairline);
    background-color: var(--color-surface);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .btn-icon {
    width: 0.9rem;
    height: 0.9rem;
    flex-shrink: 0;
  }
</style>
