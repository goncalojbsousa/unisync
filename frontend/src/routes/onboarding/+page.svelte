<script lang="ts">
import { onMount } from "svelte";
import { goto } from "$app/navigation";
import { COURSE_OPTIONS, CURRICULAR_YEAR_OPTIONS } from "$lib/auth/constants";
import AddUnitModal from "$lib/components/onboarding/AddUnitModal.svelte";
import OnboardingPreviewAside from "$lib/components/onboarding/OnboardingPreviewAside.svelte";
import OnboardingStepper from "$lib/components/onboarding/OnboardingStepper.svelte";
import BrandLogo from "$lib/components/ui/BrandLogo.svelte";
import Button from "$lib/components/ui/Button.svelte";
import SelectInput from "$lib/components/ui/SelectInput.svelte";
import {
  COURSE_UNITS_CATALOG,
  type CourseUnitOption,
  getCourseLabel,
  getUnitsByCourse,
  type SelectedUnit,
} from "$lib/onboarding/catalog";
import {
  finishOnboarding,
  loadOnboardingState,
  saveOnboardingDraft,
} from "$lib/onboarding/storage";

let step = $state<1 | 2 | 3>(1);
let userName = $state("Inês Martins");
let studentNumber = $state("202312345");
let courseId = $state(COURSE_OPTIONS[0].value);
let curricularYear = $state("3");
let units = $state<SelectedUnit[]>([]);
let isAddModalOpen = $state(false);
let isFinishing = $state(false);
let ready = $state(false);

const defaultClasses = ["Turma A", "Turma B", "Turma C"];

function getUnitClasses(unitId: string): string[] {
  return COURSE_UNITS_CATALOG.find((item) => item.id === unitId)?.classes ?? defaultClasses;
}

const stepHighlights = [
  "Calendário único de 15 semanas",
  "Alertas de semanas críticas",
  "Votações da turma em tempo real",
] as const;

const courseLabel = $derived(getCourseLabel(courseId));
const retakeUnits = $derived(units.filter((unit) => unit.isRetake));
const existingUnitIds = $derived(units.map((unit) => unit.unitId));
const availableForYearCount = $derived(
  getUnitsByCourse(courseId).filter((u) => String(u.curricularYear) === curricularYear).length
);

const recommendedUnits = $derived(
  getUnitsByCourse(courseId).filter(
    (u) =>
      String(u.curricularYear) === curricularYear &&
      u.semester === 1 &&
      !existingUnitIds.includes(u.id)
  )
);

const totalEcts = $derived(
  units.reduce((sum, item) => {
    const found = COURSE_UNITS_CATALOG.find((u) => u.id === item.unitId);
    return sum + (found?.ects ?? 6);
  }, 0)
);

$effect(() => {
  if (!ready) return;
  const validIds = new Set(getUnitsByCourse(courseId).map((item) => item.id));
  const isFirstYear = Number(curricularYear) <= 1;
  let changed = false;

  const normalized = units
    .filter((item) => {
      const keep = validIds.has(item.unitId);
      if (!keep) changed = true;
      return keep;
    })
    .map((item) => {
      if (isFirstYear && item.isRetake) {
        changed = true;
        return { ...item, isRetake: false };
      }
      return item;
    });

  if (changed) {
    units = normalized;
    persistDraft();
  }
});

onMount(() => {
  const saved = loadOnboardingState();

  // O onboarding só é apresentado uma única vez após o registo
  if (saved.completed) {
    void goto("/", { replaceState: true });
    return;
  }

  userName = saved.userName;
  studentNumber = saved.studentNumber;
  courseId = saved.courseId;
  curricularYear = String(saved.curricularYear);
  units = saved.units;
  ready = true;
});

function persistDraft() {
  saveOnboardingDraft({
    userName,
    studentNumber,
    courseId,
    curricularYear: Number(curricularYear),
    units,
  });
}

function handleAddUnits(newUnits: SelectedUnit[]) {
  units = [...units, ...newUnits];
  persistDraft();
}

function handleQuickAddUnit(unit: CourseUnitOption) {
  if (existingUnitIds.includes(unit.id)) return;
  units = [
    ...units,
    {
      unitId: unit.id,
      acronym: unit.acronym,
      name: unit.name,
      curricularYear: unit.curricularYear,
      className: unit.classes[0] ?? "Turma A",
      isRetake: false,
    },
  ];
  persistDraft();
}

function handleQuickAddAllRecommended() {
  if (recommendedUnits.length === 0) return;
  const toAdd: SelectedUnit[] = recommendedUnits.map((unit) => ({
    unitId: unit.id,
    acronym: unit.acronym,
    name: unit.name,
    curricularYear: unit.curricularYear,
    className: unit.classes[0] ?? "Turma A",
    isRetake: false,
  }));
  units = [...units, ...toAdd];
  persistDraft();
}

function handleRemoveUnit(unitId: string) {
  units = units.filter((item) => item.unitId !== unitId);
  persistDraft();
}

function handleUpdateUnitClass(unitId: string, className: string) {
  units = units.map((item) => (item.unitId === unitId ? { ...item, className } : item));
  persistDraft();
}

async function handleFinish() {
  isFinishing = true;
  await finishOnboarding({
    userName,
    studentNumber,
    courseId,
    curricularYear: Number(curricularYear),
    units,
  });
  isFinishing = false;
  await goto("/", { replaceState: true });
}
</script>

<svelte:head>
  <title>Configuração inicial · UniSync</title>
</svelte:head>

{#if ready}
  <div class="onboarding-shell">
    <!-- Cabeçalho mobile escuro -->
    <header class="mobile-header">
      <div class="mobile-brand-row">
        <a class="mobile-brand" href="/">
          <BrandLogo theme="dark" />
          <span class="mobile-caption">CALENDÁRIO COLABORATIVO</span>
        </a>
        <span class="mobile-institution">UNIPVC</span>
      </div>

      <OnboardingStepper currentStep={step} orientation="horizontal" />
    </header>

    <!-- Painel lateral escuro (esquerda em desktop, fundo em mobile) -->
    <div class="sidebar-slot">
      <OnboardingPreviewAside
        {step}
        {userName}
        {studentNumber}
        {courseLabel}
        {curricularYear}
        {units}
      />
    </div>

    <!-- Área principal clara -->
    <main class="workspace-main">
      <div class="top-utility">
        <span class="step-pill">Passo {step} de 3</span>
      </div>

      <div class="content-column">
        <header class="intro">
          <p class="eyebrow">CONFIGURAÇÃO INICIAL</p>

          {#if step === 1}
            <h1 class="title">Confirmar curso e ano.</h1>
            <p class="subtitle">
              Confirma o teu curso e ano curricular para personalizarmos o catálogo do teu semestre.
            </p>
          {:else if step === 2}
            <h1 class="title">Cada UC, a tua turma.</h1>
            <p class="subtitle">
              {#if Number(curricularYear) <= 1}
                Inclui todas as unidades curriculares que frequentas este semestre.
              {:else}
                Inclui todas as unidades curriculares que frequentas, incluindo cadeiras em atraso.
              {/if}
            </p>
          {:else}
            <h1 class="title">Tudo pronto para o semestre.</h1>
            <p class="subtitle">
              Confirma o teu percurso e as unidades curriculares antes de entrares no UniSync.
            </p>
          {/if}
        </header>

        {#if step === 1}
          <section class="card">
            <div class="card-header">
              <span class="card-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none">
                  <path
                    d="M10 3.5L17.5 7.2L10 11L2.5 7.2L10 3.5Z"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M5.5 9.2V13.2C5.5 14.8 7.5 16 10 16C12.5 16 14.5 14.8 14.5 13.2V9.2"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linecap="round"
                  />
                </svg>
              </span>
              <div>
                <h2 class="card-title">Dados do curso</h2>
                <p class="card-meta">Escola Superior de Tecnologia e Gestão · IPVC</p>
              </div>
            </div>

            <div class="two-cols">
              <SelectInput
                id="onboarding-course"
                label="Curso"
                options={COURSE_OPTIONS}
                bind:value={courseId}
              />

              <SelectInput
                id="onboarding-year"
                label="Ano curricular"
                options={CURRICULAR_YEAR_OPTIONS}
                bind:value={curricularYear}
              />
            </div>

            <div class="term-strip">
              <div class="strip-item">
                <span class="strip-label">Ano letivo</span>
                <strong>2025/26 · 1.º sem.</strong>
              </div>
              <div class="strip-item">
                <span class="strip-label">Duração</span>
                <strong>15 semanas</strong>
              </div>
              <div class="strip-item">
                <span class="strip-label">Catálogo ({curricularYear}.º ano)</span>
                <strong>{availableForYearCount} UCs base</strong>
              </div>
            </div>

            <div class="card-footer">
              <p class="footer-hint">A seguir: escolhe as tuas UCs e turmas.</p>
              <Button
                onclick={() => {
                  persistDraft();
                  step = 2;
                }}
              >
                <span>Continuar para UCs</span>
                <span aria-hidden="true">→</span>
              </Button>
            </div>
          </section>

          <ul class="highlights-strip" aria-label="Funcionalidades incluídas">
            {#each stepHighlights as highlight (highlight)}
              <li class="highlight-item">
                <span class="highlight-dot" aria-hidden="true"></span>
                <span>{highlight}</span>
              </li>
            {/each}
          </ul>
        {:else if step === 2}
          <section class="card">
            <div class="card-head-row">
              <div class="card-header">
                <span class="card-icon" aria-hidden="true">
                  <svg viewBox="0 0 20 20" fill="none">
                    <path
                      d="M3.5 5.5C3.5 4.8 4.1 4.2 4.8 4.2H8.8C9.5 4.2 10 4.8 10 5.5V15.8C10 15.1 9.5 14.5 8.8 14.5H4.8C4.1 14.5 3.5 15.1 3.5 15.8V5.5Z"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M16.5 5.5C16.5 4.8 15.9 4.2 15.2 4.2H11.2C10.5 4.2 10 4.8 10 5.5V15.8C10 15.1 10.5 14.5 11.2 14.5H15.2C15.9 14.5 16.5 15.1 16.5 15.8V5.5Z"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linejoin="round"
                    />
                  </svg>
                </span>
                <div>
                  <div class="title-with-count">
                    <h2 class="card-title">As tuas UCs</h2>
                    <span class="count-pill">
                      {units.length} {units.length === 1 ? "UC" : "UCs"}
                      {#if totalEcts > 0}
                        · {totalEcts} ECTS
                      {/if}
                    </span>
                  </div>
                  <p class="card-meta">{courseLabel} · {curricularYear}.º ano · 1.º semestre</p>
                </div>
              </div>

              <button
                type="button"
                class="add-pill-btn"
                onclick={() => {
                  isAddModalOpen = true;
                }}
              >
                + Adicionar UC
              </button>
            </div>

            {#if units.length > 0}
              <div class="units-list">
                {#each units as unit (unit.unitId)}
                  <div class="unit-card">
                    <div class="unit-main">
                      <span class="unit-acronym-badge">{unit.acronym}</span>
                      <div class="unit-details">
                        <strong class="unit-name">{unit.name}</strong>
                        <div class="unit-meta-row">
                          <span class="unit-meta">{unit.curricularYear}.º ano</span>
                          {#if unit.isRetake}
                            <span class="retake-pill">Em atraso</span>
                          {/if}
                        </div>
                      </div>
                    </div>

                    <div class="unit-controls">
                      <div
                        class="class-segmented"
                        role="group"
                        aria-label="Turma de {unit.name}"
                      >
                        <span class="seg-prefix" aria-hidden="true">Turma</span>
                        {#each getUnitClasses(unit.unitId) as classOption (classOption)}
                          <button
                            type="button"
                            class="seg-btn"
                            class:active={unit.className === classOption}
                            onclick={() => handleUpdateUnitClass(unit.unitId, classOption)}
                          >
                            {classOption.replace("Turma ", "")}
                          </button>
                        {/each}
                      </div>

                      <button
                        type="button"
                        class="remove-icon-btn"
                        onclick={() => handleRemoveUnit(unit.unitId)}
                        aria-label="Remover {unit.name}"
                        title="Remover UC"
                      >
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path
                            d="M4.5 5.5H15.5M8 5.5V4.2C8 3.8 8.3 3.5 8.7 3.5H11.3C11.7 3.5 12 3.8 12 4.2V5.5M6.2 5.5L6.8 15.2C6.8 15.9 7.4 16.5 8.1 16.5H11.9C12.6 16.5 13.2 15.9 13.2 15.2L13.8 5.5"
                            stroke="currentColor"
                            stroke-width="1.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                {/each}
              </div>
            {/if}

            {#if recommendedUnits.length > 0}
              <div class="suggestions-panel">
                <div class="suggestions-head">
                  <div>
                    <h3 class="suggestions-title">
                      Sugeridas para o {curricularYear}.º ano · 1.º semestre
                    </h3>
                    <p class="suggestions-sub">
                      Clica numa UC para adicionar de imediato ou importa todas de uma vez.
                    </p>
                  </div>

                  <button
                    type="button"
                    class="add-all-btn"
                    onclick={handleQuickAddAllRecommended}
                  >
                    Adicionar todas ({recommendedUnits.length})
                  </button>
                </div>

                <div class="suggestions-grid">
                  {#each recommendedUnits as unit (unit.id)}
                    <button
                      type="button"
                      class="suggestion-tile"
                      onclick={() => handleQuickAddUnit(unit)}
                    >
                      <span class="suggestion-acronym">{unit.acronym}</span>
                      <span class="suggestion-info">
                        <strong class="suggestion-name">{unit.name}</strong>
                        <span class="suggestion-meta">{unit.ects} ECTS · 1.º sem.</span>
                      </span>
                      <span class="suggestion-plus" aria-hidden="true">+</span>
                    </button>
                  {/each}
                </div>
              </div>
            {:else if units.length === 0}
              <div class="empty-state">
                <h3 class="empty-title">Ainda não adicionaste UCs.</h3>
                <p class="empty-desc">
                  Abre o catálogo completo para escolheres as tuas unidades curriculares e turmas.
                </p>
                <Button
                  variant="ghost"
                  onclick={() => {
                    isAddModalOpen = true;
                  }}
                >
                  + Adicionar UC
                </Button>
              </div>
            {/if}

            <div class="card-footer">
              <Button variant="ghost" onclick={() => (step = 1)}>Voltar</Button>
              <Button
                disabled={units.length === 0}
                onclick={() => {
                  persistDraft();
                  step = 3;
                }}
              >
                <span>Rever resumo</span>
                <span aria-hidden="true">→</span>
              </Button>
            </div>
          </section>
        {:else}
          <section class="card">
            <div class="card-header">
              <span class="card-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none">
                  <path
                    d="M5.5 10.5L8.5 13.5L14.5 6.8"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
              <div>
                <div class="title-with-count">
                  <h2 class="card-title">Resumo das tuas UCs</h2>
                  <span class="count-pill">
                    {units.length} {units.length === 1 ? "UC" : "UCs"}
                    {#if retakeUnits.length > 0}
                      · {retakeUnits.length} em atraso
                    {/if}
                  </span>
                </div>
                <p class="card-meta">
                  Todas as UCs selecionadas ficam incluídas no teu calendário colaborativo.
                </p>
              </div>
            </div>

            <div class="units-list">
              {#each units as unit (unit.unitId)}
                <div class="unit-card">
                  <div class="unit-main">
                    <span class="unit-acronym-badge">{unit.acronym}</span>
                    <div class="unit-details">
                      <strong class="unit-name">{unit.name}</strong>
                      <div class="unit-meta-row">
                        <span class="unit-meta">{unit.curricularYear}.º ano</span>
                        {#if unit.isRetake}
                          <span class="retake-pill">Em atraso</span>
                        {/if}
                      </div>
                    </div>
                  </div>
                  <span class="summary-class-pill">{unit.className}</span>
                </div>
              {/each}
            </div>

            <div class="card-footer">
              <Button variant="ghost" onclick={() => (step = 2)}>Voltar</Button>
              <Button loading={isFinishing} onclick={handleFinish}>
                <span>Entrar no UniSync</span>
                <span aria-hidden="true">→</span>
              </Button>
            </div>
          </section>
        {/if}
      </div>
    </main>

    <AddUnitModal
      open={isAddModalOpen}
      {courseId}
      studentYear={Number(curricularYear)}
      {existingUnitIds}
      onClose={() => {
        isAddModalOpen = false;
      }}
      onAdd={handleAddUnits}
    />
  </div>
{/if}

<style>
  .onboarding-shell {
    --control-height: 2.75rem;
    min-height: 100vh;
    background-color: var(--color-page-bg);
    display: flex;
    flex-direction: column;
  }

  /* Cabeçalho mobile escuro */
  .mobile-header {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    padding: var(--space-4) var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    border-bottom: 1px solid var(--color-hero-border);
  }

  .mobile-brand-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .mobile-brand {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    text-decoration: none;
  }

  .mobile-brand :global(.logo) {
    height: 1.7rem;
  }

  .mobile-caption {
    font-size: 0.5625rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--color-hero-muted);
  }

  .mobile-institution {
    padding: 0.25rem 0.6rem;
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-hero-border);
    background-color: var(--color-hero-card);
    font-size: 0.6875rem;
    font-weight: 700;
    color: var(--color-hero-text);
  }

  .sidebar-slot {
    order: 3;
  }

  /* Área principal clara */
  .workspace-main {
    order: 2;
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: var(--space-6) var(--space-5) var(--space-8);
    gap: var(--space-6);
  }

  .top-utility {
    display: none;
    justify-content: flex-end;
  }

  .step-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.4rem 0.9rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-secondary);
  }

  .content-column {
    width: 100%;
    max-width: 48rem;
    margin: auto;
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .intro {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .eyebrow {
    margin: 0;
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--color-text-muted);
  }

  .title {
    margin: 0;
    font-size: var(--text-2xl);
    font-weight: 800;
    letter-spacing: -0.025em;
    color: var(--color-text);
    line-height: 1.15;
  }

  .subtitle {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-secondary);
    line-height: 1.5;
  }

  .card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .card-icon {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-md);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .card-icon svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .card-head-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .card-title {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 700;
    color: var(--color-text);
  }

  .card-meta {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .two-cols {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }

  .term-strip {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border);
  }

  .strip-item {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    font-size: var(--text-xs);
    color: var(--color-text);
  }

  .strip-item strong {
    font-size: var(--text-sm);
    font-weight: 700;
  }

  .strip-label {
    color: var(--color-text-muted);
  }

  .card-footer {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding-top: var(--space-5);
    border-top: 1px solid var(--color-border);
  }

  .footer-hint {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .highlights-strip {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--space-3) var(--space-5);
  }

  .highlight-item {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: var(--text-xs);
    font-weight: 500;
    color: var(--color-text-secondary);
  }

  .highlight-dot {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary);
    flex-shrink: 0;
  }

  .add-pill-btn {
    padding: 0.45rem 0.85rem;
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border-strong);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .add-pill-btn:hover {
    background-color: var(--color-surface-muted);
  }

  .empty-state {
    padding: var(--space-6) var(--space-4);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: var(--space-3);
  }

  .empty-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
  }

  .empty-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    max-width: 24rem;
  }

  .suggestions-panel {
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .suggestions-head {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .suggestions-title {
    margin: 0;
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .suggestions-sub {
    margin: 0.15rem 0 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .add-all-btn {
    width: fit-content;
    padding: 0.45rem 0.85rem;
    border-radius: var(--radius-md);
    background-color: var(--color-load-medium-bg);
    border: 1px solid var(--color-primary);
    color: var(--color-load-medium-text);
    font-size: var(--text-xs);
    font-weight: 700;
    white-space: nowrap;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .add-all-btn:hover {
    background-color: var(--color-primary);
    color: var(--color-primary-text);
  }

  .suggestions-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-2);
  }

  .suggestion-tile {
    width: 100%;
    text-align: left;
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: 0.7rem 0.85rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .suggestion-tile:hover {
    border-color: var(--color-primary);
    background-color: var(--color-load-medium-bg);
  }

  .suggestion-acronym {
    min-width: 2.9rem;
    padding: 0.28rem 0.4rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface-muted);
    color: var(--color-text);
    font-size: 0.6875rem;
    font-weight: 800;
    text-align: center;
    flex-shrink: 0;
  }

  .suggestion-tile:hover .suggestion-acronym {
    background-color: var(--color-hero-bg);
    color: var(--color-primary);
  }

  .suggestion-info {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
    flex: 1;
  }

  .suggestion-name {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .suggestion-meta {
    font-size: 0.6875rem;
    color: var(--color-text-muted);
  }

  .suggestion-plus {
    width: 1.65rem;
    height: 1.65rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border);
    color: var(--color-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-sm);
    font-weight: 700;
    flex-shrink: 0;
  }

  .suggestion-tile:hover .suggestion-plus {
    background-color: var(--color-hero-bg);
    border-color: var(--color-hero-bg);
    color: var(--color-primary);
  }

  .title-with-count {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .count-pill {
    padding: 0.15rem 0.55rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
    font-size: 0.6875rem;
    font-weight: 700;
  }

  .units-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    max-height: min(21rem, 42vh);
    overflow-y: auto;
    padding-right: 0.2rem;
  }

  .unit-card {
    padding: 0.65rem 0.9rem;
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .unit-main {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-width: 0;
  }

  .unit-acronym-badge {
    min-width: 3rem;
    padding: 0.35rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-hero-bg);
    color: var(--color-primary);
    font-size: 0.6875rem;
    font-weight: 800;
    text-align: center;
    flex-shrink: 0;
  }

  .unit-details {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .unit-name {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .unit-meta-row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .unit-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .retake-pill {
    width: fit-content;
    padding: 0.12rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    font-size: 0.625rem;
    font-weight: 700;
  }

  .unit-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    flex-shrink: 0;
  }

  .class-segmented {
    display: inline-flex;
    align-items: center;
    padding: 0.2rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    gap: 0.2rem;
  }

  .seg-prefix {
    padding: 0 0.45rem 0 0.5rem;
    font-size: 0.6875rem;
    font-weight: 600;
    color: var(--color-text-muted);
    user-select: none;
  }

  .seg-btn {
    min-width: 2rem;
    height: 1.85rem;
    padding: 0 0.55rem;
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 700;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .seg-btn:hover {
    color: var(--color-text);
    background-color: var(--color-bg-subtle);
  }

  .seg-btn.active {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .remove-icon-btn {
    width: 2.15rem;
    height: 2.15rem;
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    background: transparent;
    color: var(--color-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .remove-icon-btn:hover {
    background-color: var(--color-danger-bg);
    border-color: var(--color-alert-border);
    color: var(--color-danger);
  }

  .remove-icon-btn svg {
    width: 1.05rem;
    height: 1.05rem;
  }

  .summary-class-pill {
    padding: 0.3rem 0.7rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    width: fit-content;
    flex-shrink: 0;
  }

  @media (min-width: 640px) {
    .two-cols,
    .suggestions-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .suggestions-head {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }

    .term-strip {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0;
    }

    .strip-item {
      padding: 0 var(--space-4);
    }

    .strip-item:first-child {
      padding-left: 0;
    }

    .strip-item:last-child {
      padding-right: 0;
    }

    .strip-item + .strip-item {
      border-left: 1px solid var(--color-border);
    }

    .card-footer {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }

    .unit-card {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }

  @media (min-width: 960px) {
    .onboarding-shell {
      display: grid;
      grid-template-columns: minmax(20.5rem, 24rem) minmax(0, 1fr);
      min-height: 100vh;
    }

    .mobile-header {
      display: none;
    }

    .sidebar-slot {
      order: 1;
    }

    .workspace-main {
      order: 2;
      min-height: 100vh;
      padding: var(--space-6) var(--space-10);
      gap: var(--space-4);
    }

    .top-utility {
      display: flex;
    }

    .card {
      padding: var(--space-6);
    }
  }
</style>
