<script lang="ts">
  import AssessmentLoadMeter from "$lib/components/dashboard/AssessmentLoadMeter.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import Drawer from "$lib/components/ui/Drawer.svelte";
  import {
    type DashboardAssessment,
    formatAssessmentDateParts,
    getAssessmentSourceLabel,
  } from "$lib/dashboard/data";
  import { getSemesterWeekMeta } from "$lib/dashboard/timeline";

  interface Props {
    assessment: DashboardAssessment | null;
    weekCount?: number;
    onClose: () => void;
    onConfirm: (id: string) => void;
    onContest: (id: string) => void;
    onProposeChange?: (assessment: DashboardAssessment) => void;
  }

  let {
    assessment,
    weekCount = 1,
    onClose,
    onConfirm,
    onContest,
    onProposeChange,
  }: Props = $props();

  const weekMeta = $derived(assessment ? getSemesterWeekMeta(assessment.week) : null);
  const dateParts = $derived(assessment ? formatAssessmentDateParts(assessment.date) : null);

  const sourceLabel = $derived.by(() => {
    if (!assessment) return "";
    if (assessment.status === "official") return "Oficial (docente)";
    return getAssessmentSourceLabel(assessment);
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

{#if assessment}
  <Drawer
    open={true}
    kicker="DETALHES DA AVALIAÇÃO"
    ariaLabel={`Detalhes de ${assessment.title}`}
    closeAriaLabel="Fechar detalhes da avaliação"
    subtleHeader={true}
    {onClose}
  >
    {#snippet header()}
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
    {/snippet}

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
            <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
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
            <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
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
            <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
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
              <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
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

    <AssessmentLoadMeter week={assessment.week} {weekCount} />

    {#snippet footer()}
      <div class="drawer-actions">
        {#if assessment.status === "official"}
          {#if onProposeChange}
            <Button variant="dark" size="sm" fullWidth onclick={() => onProposeChange(assessment)}>
              <svg class="btn-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect
                  x="2.5"
                  y="3"
                  width="11"
                  height="10"
                  rx="2"
                  stroke="currentColor"
                  stroke-width="1.4"
                />
                <path
                  d="M5.5 8.2L7.3 10L10.8 6.3"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span>Abrir votação para alterar data</span>
            </Button>
          {:else}
            <p class="official-note">
              Data oficial. Para propor alteração, contacta o delegado da turma para abrir uma
              votação.
            </p>
          {/if}
        {:else}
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
        {/if}
      </div>
    {/snippet}
  </Drawer>
{/if}

<style>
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

  .section-kicker,
  .detail-label {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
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

  .drawer-actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .official-note {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.5;
    color: var(--color-text-muted);
    text-align: center;
  }

  .btn-icon {
    width: 0.9rem;
    height: 0.9rem;
    flex-shrink: 0;
  }
</style>
