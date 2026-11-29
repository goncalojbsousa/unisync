<script lang="ts">
  import type { AssessmentType } from "$lib/dashboard/data";
  import { getSemesterWeekMeta } from "$lib/dashboard/timeline";
  import {
    getAssessmentDemonstrative,
    getAssessmentNoun,
    type WeekLoadDistribution,
  } from "$lib/teacher/load";

  interface Props {
    distribution: WeekLoadDistribution;
    currentWeek: number;
    assessmentType: AssessmentType;
  }

  let { distribution, currentWeek, assessmentType }: Props = $props();

  const weekMeta = $derived(getSemesterWeekMeta(distribution.week));
  const demonstrative = $derived(getAssessmentDemonstrative(assessmentType));
  const noun = $derived(getAssessmentNoun(assessmentType));

  const calmPercent = $derived(
    distribution.totalStudents > 0 ? (distribution.calmCount / distribution.totalStudents) * 100 : 0
  );
  const moderatePercent = $derived(
    distribution.totalStudents > 0
      ? (distribution.moderateCount / distribution.totalStudents) * 100
      : 0
  );
  const overloadedPercent = $derived(
    distribution.totalStudents > 0
      ? (distribution.overloadedCount / distribution.totalStudents) * 100
      : 0
  );

  const impactDescription = $derived.by(() => {
    const added = distribution.addedOverloadedCount;
    const studentsText =
      added === 1
        ? "Mais 1 estudante passa o limiar de 4 avaliações."
        : `Mais ${added} estudantes passam o limiar de 4 avaliações.`;

    if (distribution.week === currentWeek) {
      return `${studentsText} O ${noun} mantém-se na semana ${currentWeek} nesta simulação.`;
    }

    return `${studentsText} O ${noun} é retirado da semana ${currentWeek} e acrescentado à ${distribution.week} nesta simulação.`;
  });
</script>

<section class="card" aria-labelledby="week-load-heading">
  <div class="card-header">
    <h2 id="week-load-heading" class="card-title">Semana {distribution.week} · {weekMeta.label}</h2>
    <span class="context-pill">Carga atual · Antes {demonstrative}</span>
  </div>

  <div class="headline-block">
    <div class="metric-row">
      <strong class="metric-value">{distribution.overloadedCount}</strong>
      <span class="metric-total">de {distribution.totalStudents} estudantes</span>
    </div>
    <p class="metric-title">já têm esta semana sobrecarregada</p>
    <p class="metric-copy">
      {distribution.overloadedPercent}% da turma tem 4 ou mais avaliações nessa semana. Inclui as
      UCs em atraso no calendário pessoal de cada estudante.
    </p>
  </div>

  <hr class="divider">

  <div class="distribution-block">
    <h3 class="section-label">Distribuição atual da turma</h3>

    <div
      class="stacked-bar"
      role="img"
      aria-label={`Calma: ${distribution.calmCount}, Moderada: ${distribution.moderateCount}, Sobrecarregada: ${distribution.overloadedCount}`}
    >
      {#if calmPercent > 0}
        <span class="segment segment-calm" style={`width: ${calmPercent}%`}></span>
      {/if}
      {#if moderatePercent > 0}
        <span class="segment segment-moderate" style={`width: ${moderatePercent}%`}></span>
      {/if}
      {#if overloadedPercent > 0}
        <span class="segment segment-overloaded" style={`width: ${overloadedPercent}%`}></span>
      {/if}
    </div>

    <div class="legend-grid">
      <div class="legend-item">
        <strong class="legend-count is-calm">{distribution.calmCount}</strong>
        <span class="legend-label is-calm">Calma · 0–1</span>
      </div>
      <div class="legend-item">
        <strong class="legend-count is-moderate">{distribution.moderateCount}</strong>
        <span class="legend-label is-moderate">Moderada · 2–3</span>
      </div>
      <div class="legend-item">
        <strong class="legend-count is-overloaded">{distribution.overloadedCount}</strong>
        <span class="legend-label is-overloaded">Sobrecarregada · ≥4</span>
      </div>
    </div>
  </div>

  <hr class="divider">

  <div class="impact-block">
    <p class="impact-title">
      Com este {noun}: {distribution.afterOverloadedCount} de {distribution.totalStudents}
      sobrecarregados
    </p>
    <p class="impact-copy">{impactDescription}</p>
  </div>
</section>

<style>
  .card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-4);
    box-shadow: var(--shadow-tactile-md);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .card-header {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.4rem;
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--color-text);
  }

  .context-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.3rem 0.65rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-size: var(--text-eyebrow);
    font-weight: 700;
  }

  .headline-block {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .metric-row {
    display: flex;
    align-items: baseline;
    gap: var(--space-2);
  }

  .metric-value {
    font-size: 2.35rem;
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.03em;
    color: var(--color-load-high-text);
  }

  .metric-total {
    font-size: var(--text-base);
    color: var(--color-text-muted);
    font-weight: 500;
  }

  .metric-title {
    margin: 0.15rem 0 0;
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .metric-copy {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.5;
    color: var(--color-text-muted);
  }

  .divider {
    margin: 0;
    border: none;
    border-top: 1px solid var(--color-border-subtle);
  }

  .distribution-block {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .section-label {
    margin: 0;
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .stacked-bar {
    width: 100%;
    height: 0.575rem;
    border-radius: var(--radius-sm);
    overflow: hidden;
    display: flex;
    background-color: var(--color-bg-subtle);
  }

  .segment {
    height: 100%;
    transition: width var(--transition-fast);
  }

  .segment-calm {
    background-color: var(--color-success);
  }

  .segment-moderate {
    background-color: var(--color-warning);
  }

  .segment-overloaded {
    background-color: var(--color-load-high-text);
  }

  .legend-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
    padding-top: var(--space-1);
  }

  .legend-item {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .legend-count {
    font-size: 1.3rem;
    font-weight: 800;
    line-height: 1.1;
  }

  .legend-label {
    font-size: var(--text-eyebrow);
    font-weight: 600;
  }

  .is-calm {
    color: var(--color-success);
  }

  .is-moderate {
    color: var(--color-warning);
  }

  .is-overloaded {
    color: var(--color-load-high-text);
  }

  .impact-block {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .impact-title {
    margin: 0;
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .impact-copy {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.5;
    color: var(--color-text-muted);
  }

  @media (min-width: 640px) {
    .legend-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--space-4);
    }
  }
</style>
