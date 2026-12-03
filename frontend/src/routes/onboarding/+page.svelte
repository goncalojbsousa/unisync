<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { COURSE_OPTIONS } from "$lib/auth/constants";
  import AddUnitModal from "$lib/components/onboarding/AddUnitModal.svelte";
  import OnboardingCourseStep from "$lib/components/onboarding/OnboardingCourseStep.svelte";
  import OnboardingPreviewAside from "$lib/components/onboarding/OnboardingPreviewAside.svelte";
  import OnboardingStepper from "$lib/components/onboarding/OnboardingStepper.svelte";
  import OnboardingSummaryStep from "$lib/components/onboarding/OnboardingSummaryStep.svelte";
  import OnboardingUnitsStep from "$lib/components/onboarding/OnboardingUnitsStep.svelte";
  import BrandLogo from "$lib/components/ui/BrandLogo.svelte";
  import {
    COURSE_UNITS_CATALOG,
    type CourseUnitOption,
    getCourseLabel,
    getUnitsByCourse,
    type SelectedUnit,
    toSelectedUnit,
  } from "$lib/onboarding/catalog";
  import { saveMyEnrollments } from "$lib/onboarding/service";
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

  const courseLabel = $derived(getCourseLabel(courseId));
  const retakeCount = $derived(units.filter((unit) => unit.isRetake).length);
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
    units = [...units, { ...toSelectedUnit(unit, Number(curricularYear)), isRetake: false }];
    persistDraft();
  }

  function handleQuickAddAllRecommended() {
    if (recommendedUnits.length === 0) return;
    const studentYear = Number(curricularYear);
    const toAdd = recommendedUnits.map((unit) => ({
      ...toSelectedUnit(unit, studentYear),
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
    await saveMyEnrollments(units).catch((err) => {
      console.error("[onboarding] Erro ao guardar as UCs:", err);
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
          <OnboardingCourseStep
            bind:courseId
            bind:curricularYear
            {availableForYearCount}
            onContinue={() => {
              persistDraft();
              step = 2;
            }}
          />
        {:else if step === 2}
          <OnboardingUnitsStep
            {courseLabel}
            {curricularYear}
            {units}
            {recommendedUnits}
            {totalEcts}
            onOpenAddModal={() => {
              isAddModalOpen = true;
            }}
            onQuickAddUnit={handleQuickAddUnit}
            onQuickAddAllRecommended={handleQuickAddAllRecommended}
            onUpdateUnitClass={handleUpdateUnitClass}
            onRemoveUnit={handleRemoveUnit}
            onBack={() => {
              step = 1;
            }}
            onContinue={() => {
              persistDraft();
              step = 3;
            }}
          />
        {:else}
          <OnboardingSummaryStep
            {units}
            {retakeCount}
            {isFinishing}
            onBack={() => {
              step = 2;
            }}
            onFinish={handleFinish}
          />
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
    font-size: var(--text-2xs);
    font-weight: 600;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-hero-muted);
  }

  .mobile-institution {
    padding: 0.25rem 0.6rem;
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-hero-border);
    background-color: var(--color-hero-card);
    font-size: var(--text-2xs);
    font-weight: 700;
    color: var(--color-hero-text);
  }

  .sidebar-slot {
    order: 3;
  }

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
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .title {
    margin: 0;
    font-size: var(--text-page-title);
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
  }
</style>
