<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import CandidateDateCard from "$lib/components/teacher/CandidateDateCard.svelte";
  import ClassProposalCard from "$lib/components/teacher/ClassProposalCard.svelte";
  import CompareDatesCard from "$lib/components/teacher/CompareDatesCard.svelte";
  import ProposalDetailDrawer from "$lib/components/teacher/ProposalDetailDrawer.svelte";
  import TeacherPicker from "$lib/components/teacher/TeacherPicker.svelte";
  import WeekLoadContextCard from "$lib/components/teacher/WeekLoadContextCard.svelte";
  import type { SelectOption } from "$lib/components/ui/SelectInput.svelte";
  import {
    buildSemesterWeeks,
    type DashboardAssessment,
    getReferenceWeek,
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
    buildWeekRangeDistributions,
    formatCurrentTime,
    getClassSizeForScope,
    orderProposalsForTeacher,
    simulateWeekLoad,
  } from "$lib/teacher/load";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let assessments = $state<DashboardAssessment[]>([]);
  let proposals = $state<ProposalItem[]>([]);
  let isLoading = $state(true);
  let loadFailed = $state(false);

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
      loadFailed = true;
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

  const comparisonItems = $derived(
    selectedAssessment
      ? buildCandidateComparisons(assessments, selectedAssessment, candidateDate, totalStudents)
      : []
  );

  const todayWeek = $derived(getReferenceWeek(personalWeeks));
  const distributions = $derived.by(() => {
    if (!selectedAssessment) return [];
    const from = Math.max(1, Math.min(8, todayWeek, selectedAssessment.week));
    return buildWeekRangeDistributions(
      assessments,
      selectedAssessment,
      from,
      Math.min(15, from + 7),
      totalStudents
    );
  });

  function weekTone(week: number): "calm" | "mid" | "heavy" | "none" {
    if (week === candidateWeek) return "calm";
    const item = distributions.find((d) => d.week === week);
    if (!item || item.totalStudents === 0) return "none";
    const share = item.overloadedCount / item.totalStudents;
    if (share >= 0.5) return "heavy";
    if (share >= 0.25) return "mid";
    return "none";
  }

  const unitAssessments = $derived(
    [...assessmentsInClass].sort((a, b) => a.date.localeCompare(b.date))
  );

  // Efeito da proposta ativa: estudantes sobrecarregados na data atual vs. na proposta
  const proposalEffect = $derived.by(() => {
    if (!activeProposal) return null;
    const target =
      assessments.find((item) => item.id === activeProposal.assessmentId) ?? selectedAssessment;
    if (!target) return null;
    const size = getClassSizeForScope(activeProposal.classScope);
    return {
      before: simulateWeekLoad(assessments, target, activeProposal.currentWeek, size)
        .afterOverloadedCount,
      after: simulateWeekLoad(assessments, target, activeProposal.proposedWeek, size)
        .afterOverloadedCount,
    };
  });

  const pickFields = $derived([
    {
      id: "unit",
      label: "Unidade curricular",
      options: unitOptions,
      main: selectedUnitAcronym || "—",
      sub: assessmentsInUnit[0]?.unitName,
    },
    {
      id: "class",
      label: "Turma",
      options: classOptions,
      main: selectedClassScope || "—",
      sub: selectedClassScope ? String(getClassSizeForScope(selectedClassScope)) : undefined,
    },
    {
      id: "assessment",
      label: "Avaliação",
      options: assessmentOptions,
      main: selectedAssessment?.type ?? "—",
      sub: selectedAssessment ? `${selectedAssessment.weight}%` : undefined,
    },
  ]);

  function handlePick(id: string, value: string) {
    if (id === "unit") selectedUnitAcronym = value;
    else if (id === "class") selectedClassScope = value;
    else selectedAssessmentId = value;
  }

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
  bleed
  onAddAssessment={() => {
    isAddAssessmentOpen = true;
  }}
>
  <div class="doc">
    <div class="doc-main">
      <div class="head">
        <div>
          <h1>Vista docente</h1>
          <p>Vê a carga da turma antes de marcar ou mudar uma avaliação.</p>
        </div>
        <div class="who num">
          <strong>Semana {String(todayWeek).padStart(2, "0")} / 15</strong>
          <span>{teacherName}</span>
        </div>
      </div>

      {#if isLoading}
        <div class="state" role="status">
          <span class="spinner" aria-hidden="true"></span>
          A carregar avaliações e carga agregada da turma…
        </div>
      {:else if loadFailed}
        <div class="state error" role="alert">
          <strong>Não foi possível carregar as avaliações do servidor.</strong>
          <span>Verifica a ligação e recarrega a página.</span>
        </div>
      {:else if !selectedAssessment}
        <div class="state">
          <strong>Ainda não existem avaliações registadas</strong>
          <span>
            Adiciona uma avaliação para simular a carga semanal agregada da turma antes de confirmar
            a data oficial.
          </span>
        </div>
      {:else}
        <div class="pick-wrap">
          <TeacherPicker
            fields={pickFields}
            values={{
              unit: selectedUnitAcronym,
              class: selectedClassScope,
              assessment: selectedAssessmentId,
            }}
            onchange={handlePick}
          />
        </div>

        <div class="chart">
          <WeekLoadContextCard
            {distributions}
            currentWeek={selectedAssessment.week}
            {candidateWeek}
            {todayWeek}
            classLabel={selectedClassScope}
          />
        </div>

        <section class="decide">
          <CandidateDateCard
            currentDate={selectedAssessment.date}
            {candidateDate}
            {candidateTime}
            {weekTone}
            onSelectDate={(dateIso) => {
              candidateDate = dateIso;
              feedbackMessage = null;
            }}
            onChangeTime={(time) => {
              candidateTime = time;
              feedbackMessage = null;
            }}
          />

          <CompareDatesCard
            items={comparisonItems}
            {candidateDate}
            unitAcronym={selectedAssessment.unitAcronym}
            assessmentType={selectedAssessment.type}
            {totalStudents}
            saving={isSavingOfficial}
            {feedbackMessage}
            {errorMessage}
            onSelectDate={(dateIso) => {
              candidateDate = dateIso;
              feedbackMessage = null;
            }}
            onConfirmOfficial={handleConfirmOfficial}
          />
        </section>

        <p class="priv">
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect
              x="3"
              y="7"
              width="10"
              height="7"
              rx="1.5"
              stroke="currentColor"
              stroke-width="1.4"
            />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" stroke-width="1.4" />
          </svg>
          Dados agregados de {totalStudents} calendários da {selectedClassScope}. Nenhum estudante é
          identificado. Atualizado hoje, {lastUpdatedAt}.
        </p>
      {/if}
    </div>

    <ClassProposalCard
      proposal={activeProposal}
      currentIndex={activeProposalIndex}
      totalCount={orderedProposals.length}
      deciding={isDecidingProposal}
      effect={proposalEffect}
      unitAcronym={selectedUnitAcronym}
      {unitAssessments}
      onPrev={handlePrevProposal}
      onNext={handleNextProposal}
      onAccept={(proposal) => handleDecideProposal(proposal.id, true)}
      onReject={(proposal) => handleDecideProposal(proposal.id, false)}
      onViewDetails={(proposal) => {
        drawerProposalId = proposal.id;
      }}
    />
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
  .doc {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    flex: 1;
  }

  .doc-main {
    padding: var(--space-6) var(--space-5) var(--space-8);
    min-width: 0;
  }

  .head {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  h1 {
    margin: 0;
    font-size: 1.875rem;
    line-height: 1.1;
    letter-spacing: -0.035em;
    font-weight: 800;
  }

  .head p {
    margin: var(--space-2) 0 0;
    font-size: 0.96875rem;
    color: var(--color-text-muted);
  }

  .who {
    font-family: var(--font-mono);
    white-space: nowrap;
  }

  .who strong {
    display: block;
    font-size: var(--text-sm);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: 0.04em;
  }

  .who span {
    display: block;
    margin-top: 3px;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .pick-wrap {
    margin-top: 1.625rem;
  }

  .chart {
    margin-top: 2.125rem;
  }

  .decide {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2.25rem;
    margin-top: 2.375rem;
    padding-top: 1.875rem;
    border-top: 1px solid var(--color-border);
  }

  .priv {
    display: flex;
    gap: 0.625rem;
    align-items: center;
    margin: 2.75rem 0 0;
    padding-top: 0.875rem;
    border-top: 1px solid var(--color-border);
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    letter-spacing: 0.03em;
    color: var(--color-text-muted);
  }

  .priv svg {
    width: 0.875rem;
    height: 0.875rem;
    flex-shrink: 0;
  }

  .state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-2);
    margin-top: 1.625rem;
    padding: var(--space-12) var(--space-4);
    border-top: 1px solid var(--color-border);
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    text-align: center;
  }

  .state strong {
    color: var(--color-text);
  }

  .state.error strong {
    color: var(--color-danger);
  }

  .spinner {
    width: 1.25rem;
    height: 1.25rem;
    border: 2px solid var(--color-border);
    border-top-color: var(--color-primary);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (min-width: 960px) {
    .doc {
      grid-template-columns: minmax(0, 1fr) 23.75rem;
      align-items: stretch;
    }

    .doc-main {
      padding: var(--space-10) var(--space-10) 3.5rem;
    }

    .head {
      flex-direction: row;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--space-6);
    }

    h1 {
      font-size: 2.375rem;
    }

    .who {
      text-align: right;
    }

    .decide {
      grid-template-columns: 18.25rem minmax(0, 1fr);
      gap: var(--space-10);
    }
  }
</style>
