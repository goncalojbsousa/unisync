<script lang="ts">
  import { ACTIVE_SEMESTER } from "@unisync/shared/semester";
  import BrandLogo from "$lib/components/ui/BrandLogo.svelte";
  import type { SelectedUnit } from "$lib/onboarding/catalog";
  import { getUserInitials } from "$lib/utils/text";
  import OnboardingStepper from "./OnboardingStepper.svelte";

  interface Props {
    step: 1 | 2 | 3;
    userName: string;
    studentNumber: string;
    courseLabel: string;
    curricularYear: string;
    units: SelectedUnit[];
  }

  let { step, userName, studentNumber, courseLabel, curricularYear, units }: Props = $props();

  const initials = $derived(getUserInitials(userName));

  const retakeCount = $derived(units.filter((u) => u.isRetake).length);
</script>

<aside class="sidebar-panel" aria-label="Progresso e pré-visualização do perfil académico">
  <div class="sidebar-brand-row">
    <a class="brand-group" href="/">
      <BrandLogo theme="dark" />
      <span class="brand-caption">CALENDÁRIO COLABORATIVO</span>
    </a>

    <span class="institution-pill">UNIPVC</span>
  </div>

  <div class="sidebar-stepper">
    <OnboardingStepper currentStep={step} orientation="vertical" />
  </div>

  <div class="preview-card">
    <span class="eyebrow">PRÉ-VISUALIZAÇÃO DO PERFIL</span>

    <div class="identity-row">
      <span class="avatar">{initials}</span>
      <div class="identity-info">
        <strong class="student-name">{userName}</strong>
        <span class="student-meta">N.º {studentNumber} · Estudante</span>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-box">
        <span class="stat-label">Curso</span>
        <strong class="stat-value">{courseLabel}</strong>
      </div>
      <div class="stat-box">
        <span class="stat-label">Ano curricular</span>
        <strong class="stat-value">{curricularYear}.º ano</strong>
      </div>
      <div class="stat-box">
        <span class="stat-label">Semestre ativo</span>
        <strong class="stat-value"
          >{ACTIVE_SEMESTER.semester}.º · {ACTIVE_SEMESTER.academicYear}</strong
        >
      </div>
      <div class="stat-box">
        <span class="stat-label">UCs escolhidas</span>
        <strong class="stat-value accent"
          >{units.length} {units.length === 1 ? "UC" : "UCs"}</strong
        >
      </div>
    </div>

    <div class="units-summary">
      <div class="units-header">
        <span class="units-label">UCs selecionadas</span>
        {#if retakeCount > 0}
          <span class="retake-tag">{retakeCount} em atraso</span>
        {/if}
      </div>

      {#if units.length === 0}
        <div class="units-empty">
          <strong class="units-empty-title">Ainda sem UCs adicionadas</strong>
          <p class="units-empty-desc">
            {#if step === 1}
              No passo seguinte vais escolher as tuas cadeiras e respetivas turmas.
            {:else}
              Adiciona pelo menos 1 UC para continuares para o resumo.
            {/if}
          </p>
        </div>
      {:else}
        <ul class="unit-chips">
          {#each units as unit (unit.unitId)}
            <li class="unit-chip">
              <span class="chip-acronym">{unit.acronym}</span>
              <span class="chip-class">{unit.className}</span>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  </div>

  <p class="sidebar-note">
    Podes atualizar o curso, ano ou lista de UCs a qualquer momento no Perfil.
  </p>
</aside>

<style>
  .sidebar-panel {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  .sidebar-brand-row {
    display: none;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding-bottom: var(--space-5);
    border-bottom: 1px solid var(--color-hero-border);
  }

  .brand-group {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    text-decoration: none;
  }

  .brand-group :global(.logo) {
    height: 1.95rem;
  }

  .brand-caption {
    font-size: var(--text-2xs);
    font-weight: 600;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-hero-muted);
  }

  .institution-pill {
    padding: 0.3rem 0.7rem;
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-hero-border);
    background-color: var(--color-hero-card);
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-hero-text);
  }

  .sidebar-stepper {
    display: none;
  }

  .preview-card {
    background-color: var(--color-hero-card);
    border: 1px solid var(--color-hero-border);
    border-radius: var(--radius-lg);
    padding: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .eyebrow {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-primary);
  }

  .identity-row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .avatar {
    width: 2.65rem;
    height: 2.65rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-hero-bg);
    border: 1.5px solid var(--color-primary);
    color: var(--color-primary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-xs);
    font-weight: 800;
    flex-shrink: 0;
  }

  .identity-info {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
  }

  .student-name {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-hero-text);
  }

  .student-meta {
    font-size: var(--text-xs);
    color: var(--color-hero-muted);
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);
  }

  .stat-box {
    padding: 0.65rem 0.75rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    border: 1px solid var(--color-hero-border);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .stat-label {
    font-size: var(--text-2xs);
    color: var(--color-hero-muted);
  }

  .stat-value {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-hero-text);
    line-height: 1.3;
  }

  .stat-value.accent {
    color: var(--color-primary);
  }

  .units-summary {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding-top: var(--space-1);
  }

  .units-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .units-label {
    font-size: var(--text-2xs);
    font-weight: 600;
    color: var(--color-hero-muted);
  }

  .retake-tag {
    padding: 0.15rem 0.5rem;
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-primary);
    color: var(--color-primary);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .units-empty {
    padding: var(--space-3);
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    border: 1px dashed var(--color-hero-border);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .units-empty-title {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-hero-text);
  }

  .units-empty-desc {
    margin: 0;
    font-size: var(--text-2xs);
    color: var(--color-hero-muted);
    line-height: 1.45;
  }

  .unit-chips {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    max-height: 6.25rem;
    overflow-y: auto;
  }

  .unit-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.3rem 0.6rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-hero-bg);
    border: 1px solid var(--color-hero-border);
    font-size: var(--text-xs);
  }

  .chip-acronym {
    font-weight: 700;
    color: var(--color-primary);
  }

  .chip-class {
    color: var(--color-hero-muted);
  }

  .sidebar-note {
    margin: auto 0 0;
    font-size: var(--text-xs);
    color: var(--color-hero-muted);
    line-height: 1.5;
  }

  @media (min-width: 960px) {
    .sidebar-panel {
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
      padding: var(--space-6) var(--space-8);
      gap: var(--space-5);
    }

    .sidebar-brand-row {
      display: flex;
    }

    .sidebar-stepper {
      display: block;
    }
  }
</style>
