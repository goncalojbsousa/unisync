<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import CandidateDateCard from "$lib/components/teacher/CandidateDateCard.svelte";
  import ClassProposalCard from "$lib/components/teacher/ClassProposalCard.svelte";
  import CompareDatesCard from "$lib/components/teacher/CompareDatesCard.svelte";
  import ProposalDetailDrawer from "$lib/components/teacher/ProposalDetailDrawer.svelte";
  import WeekLoadContextCard from "$lib/components/teacher/WeekLoadContextCard.svelte";
  import SelectInput, { type SelectOption } from "$lib/components/ui/SelectInput.svelte";
  import {
    buildSemesterWeeks,
    type DashboardAssessment,
    getSemesterWeekFromDate,
  } from "$lib/dashboard/data";
  import {
    createAssessmentApi,
    fetchAssessments,
    setAssessmentOfficialApi,
  } from "$lib/dashboard/service";
  import { buildTimelineTracks } from "$lib/dashboard/timeline";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";
  import type { ProposalItem } from "$lib/proposals/data";
  import { applyVotesUpdate, subscribeToProposalVotes } from "$lib/proposals/live";
  import { decideProposalApi, fetchProposals } from "$lib/proposals/service";
  import { formatLongDayMonth, shiftDateByWeeks } from "$lib/teacher/calendar";
  import {
    buildCandidateComparisons,
    formatCurrentTime,
    getClassSizeForScope,
    orderProposalsForTeacher,
    simulateWeekLoad,
  } from "$lib/teacher/load";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let assessments = $state<DashboardAssessment[]>([]);
  let proposals = $state<ProposalItem[]>([]);
  let isLoading = $state(true);

  let selectedUnitAcronym = $state("");
  let selectedClassScope = $state("");
  let selectedAssessmentId = $state("");
  let candidateDate = $state("2025-11-24");
  let candidateTime = $state("10:00");

  let isSavingOfficial = $state(false);
  let isDecidingProposal = $state(false);
  let selectedProposalId = $state<string | null>(null);
  let drawerProposalId = $state<string | null>(null);
  let feedbackMessage = $state<string | null>(null);
  let errorMessage = $state<string | null>(null);
  let isAddAssessmentOpen = $state(false);
  let lastUpdatedAt = $state(formatCurrentTime());

  onMount(() =>
    subscribeToProposalVotes((update) => {
      proposals = applyVotesUpdate(proposals, update);
    })
  );

  onMount(async () => {
    profile = loadOnboardingState();

    try {
      const [loadedAssessments, loadedProposals] = await Promise.all([
        fetchAssessments(),
        fetchProposals(),
      ]);
      assessments = loadedAssessments;
      proposals = loadedProposals;
      lastUpdatedAt = formatCurrentTime();
    } catch (err) {
      console.error("[docente] Erro ao carregar dados da API:", err);
      errorMessage = "Não foi possível carregar as avaliações do servidor.";
    } finally {
      isLoading = false;
    }
  });

  const teacherName = $derived(
    (page.data.user as { name?: string } | null)?.name?.trim() || profile.userName || "Docente"
  );
  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const tracks = $derived(buildTimelineTracks(profile.units, assessments));
  const unitsCount = $derived(tracks.length);
  const personalWeeks = $derived(buildSemesterWeeks(assessments));

  const unitOptions = $derived.by((): SelectOption[] => {
    const seen = new Map<string, string>();
    for (const item of assessments) {
      if (!seen.has(item.unitAcronym)) {
        seen.set(item.unitAcronym, item.unitName);
      }
    }
    return Array.from(seen.entries()).map(([acronym, name]) => ({
      value: acronym,
      label: `${acronym} · ${name}`,
    }));
  });

  // Mantém a UC selecionada válida sempre que a lista muda
  $effect(() => {
    if (unitOptions.length === 0) return;
    const exists = unitOptions.some((option) => option.value === selectedUnitAcronym);
    if (!exists) {
      const withOpenProposal = proposals.find((item) => item.status === "open");
      const preferred =
        withOpenProposal && unitOptions.some((o) => o.value === withOpenProposal.unitAcronym)
          ? withOpenProposal.unitAcronym
          : unitOptions[0].value;
      selectedUnitAcronym = preferred;
    }
  });

  const assessmentsInUnit = $derived(
    assessments.filter((item) => item.unitAcronym === selectedUnitAcronym)
  );

  const classOptions = $derived.by((): SelectOption[] => {
    const scopes = Array.from(new Set(assessmentsInUnit.map((item) => item.classScope)));
    return scopes.map((scope) => {
      const students = getClassSizeForScope(scope);
      return {
        value: scope,
        label: `${scope} · ${students} estudantes`,
      };
    });
  });

  $effect(() => {
    if (classOptions.length === 0) {
      selectedClassScope = "";
      return;
    }
    const exists = classOptions.some((option) => option.value === selectedClassScope);
    if (!exists) {
      selectedClassScope = classOptions[0].value;
    }
  });

  const assessmentsInClass = $derived(
    assessmentsInUnit.filter((item) => item.classScope === selectedClassScope)
  );

  const assessmentOptions = $derived<SelectOption[]>(
    assessmentsInClass.map((item) => ({
      value: item.id,
      label: `${item.type} · ${item.weight}%`,
    }))
  );

  $effect(() => {
    if (assessmentsInClass.length === 0) {
      selectedAssessmentId = "";
      return;
    }
    const exists = assessmentsInClass.some((item) => item.id === selectedAssessmentId);
    if (!exists) {
      selectedAssessmentId = assessmentsInClass[0].id;
    }
  });

  const selectedAssessment = $derived(
    assessmentsInClass.find((item) => item.id === selectedAssessmentId) ?? null
  );

  const orderedProposals = $derived(orderProposalsForTeacher(proposals, selectedAssessment));

  const activeProposalIndex = $derived.by(() => {
    if (orderedProposals.length === 0) return 0;
    const idx = orderedProposals.findIndex((item) => item.id === selectedProposalId);
    return Math.max(idx, 0);
  });

  const activeProposal = $derived(orderedProposals[activeProposalIndex] ?? null);
  const drawerProposal = $derived(
    drawerProposalId ? (proposals.find((item) => item.id === drawerProposalId) ?? null) : null
  );

  function handleSelectProposalIndex(index: number) {
    const target = orderedProposals[index];
    if (target) selectedProposalId = target.id;
  }

  function handlePrevProposal() {
    if (orderedProposals.length <= 1) return;
    const nextIndex = (activeProposalIndex - 1 + orderedProposals.length) % orderedProposals.length;
    handleSelectProposalIndex(nextIndex);
  }

  function handleNextProposal() {
    if (orderedProposals.length <= 1) return;
    const nextIndex = (activeProposalIndex + 1) % orderedProposals.length;
    handleSelectProposalIndex(nextIndex);
  }

  let lastInitializedAssessmentId = $state<string | null>(null);

  // Sempre que muda a avaliação selecionada, sugere a data da proposta ativa ou +2 semanas
  $effect(() => {
    if (!selectedAssessment || selectedAssessment.id === lastInitializedAssessmentId) return;
    lastInitializedAssessmentId = selectedAssessment.id;
    feedbackMessage = null;
    errorMessage = null;

    const matchingProposal = proposals.find(
      (item) =>
        item.status === "open" &&
        (item.assessmentId === selectedAssessment.id ||
          (item.unitAcronym === selectedAssessment.unitAcronym &&
            item.classScope === selectedAssessment.classScope))
    );

    candidateDate = matchingProposal
      ? matchingProposal.proposedDate
      : shiftDateByWeeks(selectedAssessment.date, 2);
    candidateTime = matchingProposal?.proposedTime || selectedAssessment.time || "10:00";
  });

  const totalStudents = $derived(
    selectedAssessment ? getClassSizeForScope(selectedAssessment.classScope) : 42
  );

  const candidateWeek = $derived(getSemesterWeekFromDate(candidateDate));

  const candidateDistribution = $derived(
    selectedAssessment
      ? simulateWeekLoad(assessments, selectedAssessment, candidateWeek, totalStudents)
      : null
  );

  const comparisonItems = $derived(
    selectedAssessment
      ? buildCandidateComparisons(assessments, selectedAssessment, candidateDate, totalStudents)
      : []
  );

  const heroEyebrow = $derived(
    selectedUnitAcronym
      ? `${teacherName.toUpperCase()} · DOCENTE DE ${selectedUnitAcronym.toUpperCase()}`
      : `${teacherName.toUpperCase()} · VISTA DOCENTE`
  );

  async function handleConfirmOfficial() {
    if (!selectedAssessment || isSavingOfficial) return;
    isSavingOfficial = true;
    feedbackMessage = null;
    errorMessage = null;

    try {
      const updated = await setAssessmentOfficialApi(selectedAssessment.id, {
        date: candidateDate,
        time: candidateTime || undefined,
      });
      assessments = assessments
        .map((item) => (item.id === updated.id ? updated : item))
        .sort((a, b) => a.date.localeCompare(b.date));
      lastUpdatedAt = formatCurrentTime();
      feedbackMessage = `Data oficial definida para ${formatLongDayMonth(updated.date)}.`;
    } catch (err) {
      console.error("[docente] Erro ao definir data oficial:", err);
      errorMessage = "Não foi possível definir a data oficial. Tenta novamente.";
    } finally {
      isSavingOfficial = false;
    }
  }

  async function handleDecideProposal(id: string, approved: boolean, note?: string) {
    if (isDecidingProposal) return;
    isDecidingProposal = true;
    feedbackMessage = null;
    errorMessage = null;

    try {
      const updated = await decideProposalApi(id, approved, note);
      proposals = proposals.map((item) => (item.id === updated.id ? updated : item));
      if (approved) {
        assessments = await fetchAssessments();
        if (selectedAssessment && updated.assessmentId === selectedAssessment.id) {
          candidateDate = updated.proposedDate;
          candidateTime = updated.proposedTime || candidateTime;
        }
        feedbackMessage = `Proposta aceite e data oficial atualizada para ${formatLongDayMonth(updated.proposedDate)}.`;
      } else {
        feedbackMessage = "Proposta rejeitada pelo docente.";
      }
      lastUpdatedAt = formatCurrentTime();
      drawerProposalId = null;
    } catch (err) {
      console.error("[docente] Erro ao decidir proposta:", err);
      errorMessage = "Não foi possível registar a decisão sobre a proposta.";
    } finally {
      isDecidingProposal = false;
    }
  }

  async function handleAddAssessment(assessment: DashboardAssessment) {
    try {
      const created = await createAssessmentApi(assessment);
      assessments = [...assessments, created].sort((a, b) => a.date.localeCompare(b.date));
      selectedUnitAcronym = created.unitAcronym;
      selectedClassScope = created.classScope;
      selectedAssessmentId = created.id;
      lastUpdatedAt = formatCurrentTime();
    } catch (err) {
      console.error("[docente] Erro ao criar avaliação:", err);
    }
  }
</script>

<svelte:head>
  <title>Vista docente · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={teacherName}
  userRoleLabel="Docente · UNIPVC"
  {unitsCount}
  notificationsCount={0}
  onAddAssessment={() => {
    isAddAssessmentOpen = true;
  }}
>
  <div class="teacher-page">
    <header class="hero">
      <p class="eyebrow">{heroEyebrow}</p>
      <h1 class="heading">Escolher a data com contexto.</h1>
      <p class="subtitle">
        Consulta a carga agregada dos estudantes antes de definir uma avaliação.
      </p>
    </header>

    {#if isLoading}
      <section class="empty-card">
        <p class="empty-copy">A carregar avaliações e carga agregada da turma...</p>
      </section>
    {:else if !selectedAssessment || !candidateDistribution}
      <section class="empty-card">
        <h2 class="empty-title">Ainda não existem avaliações registadas</h2>
        <p class="empty-copy">
          Adiciona uma avaliação para simular a carga semanal agregada da turma antes de confirmar a
          data oficial.
        </p>
      </section>
    {:else}
      <section class="filters-grid" aria-label="Filtros da simulação">
        <SelectInput
          id="teacher-unit"
          label="Unidade curricular"
          bind:value={selectedUnitAcronym}
          options={unitOptions}
        />
        <SelectInput
          id="teacher-class"
          label="Turma"
          bind:value={selectedClassScope}
          options={classOptions}
        />
        <SelectInput
          id="teacher-assessment"
          label="Avaliação"
          bind:value={selectedAssessmentId}
          options={assessmentOptions}
        />
      </section>

      <div class="workspace-grid">
        <div class="left-column">
          <CandidateDateCard
            currentDate={selectedAssessment.date}
            {candidateDate}
            {candidateTime}
            onSelectDate={(dateIso) => {
              candidateDate = dateIso;
              feedbackMessage = null;
            }}
            onChangeTime={(time) => {
              candidateTime = time;
              feedbackMessage = null;
            }}
          />

          <ClassProposalCard
            proposal={activeProposal}
            currentIndex={activeProposalIndex}
            totalCount={orderedProposals.length}
            deciding={isDecidingProposal}
            onPrev={handlePrevProposal}
            onNext={handleNextProposal}
            onSelectIndex={handleSelectProposalIndex}
            onAccept={(proposal) => handleDecideProposal(proposal.id, true)}
            onReject={(proposal) => handleDecideProposal(proposal.id, false)}
            onViewDetails={(proposal) => {
              drawerProposalId = proposal.id;
            }}
          />
        </div>

        <div class="right-column">
          <WeekLoadContextCard
            distribution={candidateDistribution}
            currentWeek={selectedAssessment.week}
            assessmentType={selectedAssessment.type}
          />

          <CompareDatesCard
            items={comparisonItems}
            {candidateDate}
            unitAcronym={selectedAssessment.unitAcronym}
            assessmentType={selectedAssessment.type}
            saving={isSavingOfficial}
            {feedbackMessage}
            {errorMessage}
            onSelectDate={(dateIso) => {
              candidateDate = dateIso;
              feedbackMessage = null;
            }}
            onConfirmOfficial={handleConfirmOfficial}
          />
        </div>
      </div>

      <footer class="privacy-footer">
        Dados agregados dos {totalStudents} calendários da turma · Sem identificação da carga
        individual · Atualizado hoje, {lastUpdatedAt}
      </footer>
    {/if}
  </div>
</AppShell>

<ProposalDetailDrawer
  proposal={drawerProposal}
  deciding={isDecidingProposal}
  onClose={() => {
    drawerProposalId = null;
  }}
  onDecide={handleDecideProposal}
/>

<AddAssessmentModal
  open={isAddAssessmentOpen}
  courseId={profile.courseId}
  units={profile.units}
  {personalWeeks}
  onClose={() => {
    isAddAssessmentOpen = false;
  }}
  onAdd={handleAddAssessment}
/>

<style>
  .teacher-page {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .hero {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .eyebrow {
    margin: 0;
    font-size: var(--text-eyebrow);
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--color-text-muted);
  }

  .heading {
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
    color: var(--color-text-muted);
  }

  .filters-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }

  .workspace-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-4);
    align-items: stretch;
  }

  .left-column,
  .right-column {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-width: 0;
  }

  .left-column > :global(:last-child),
  .right-column > :global(:last-child) {
    flex: 1;
  }

  .empty-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-5);
    box-shadow: var(--shadow-tactile-md);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .empty-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 800;
    color: var(--color-text);
  }

  .empty-copy {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .privacy-footer {
    font-size: var(--text-eyebrow);
    color: var(--color-text-muted);
    line-height: 1.5;
  }

  @media (min-width: 960px) {
    .filters-grid,
    .workspace-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--space-5);
    }

    .left-column {
      grid-column: 1;
      gap: var(--space-5);
    }

    .right-column {
      grid-column: 2 / span 2;
      gap: var(--space-5);
    }
  }
</style>
