<script lang="ts">
  import { SEMESTER_LABEL, SEMESTER_WEEKS } from "@unisync/shared/semester";
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { userHasRole } from "$lib/auth/roles";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AssessmentDetailDrawer from "$lib/components/dashboard/AssessmentDetailDrawer.svelte";
  import SemesterKpiStrip from "$lib/components/dashboard/SemesterKpiStrip.svelte";
  import SemesterLoadChart from "$lib/components/dashboard/SemesterLoadChart.svelte";
  import UpcomingAssessmentsList from "$lib/components/dashboard/UpcomingAssessmentsList.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import PageHeading from "$lib/components/layout/PageHeading.svelte";
  import ConcludedProposalDetail from "$lib/components/proposals/ConcludedProposalDetail.svelte";
  import OpenProposalModal from "$lib/components/proposals/OpenProposalModal.svelte";
  import ProposalVotePanel from "$lib/components/proposals/ProposalVotePanel.svelte";
  import FeedbackBanner from "$lib/components/ui/FeedbackBanner.svelte";
  import PageStatusState from "$lib/components/ui/PageStatusState.svelte";
  import {
    buildSemesterWeeks,
    type DashboardAssessment,
    getReferenceWeek,
    getWeekdayShort,
    type NewAssessment,
    sortByDate,
  } from "$lib/dashboard/data";
  import {
    confirmAssessmentApi,
    contestAssessmentApi,
    createAssessmentApi,
    fetchAssessments,
  } from "$lib/dashboard/service";
  import {
    buildTimelineTracks,
    getUcColors,
    isProposalTargetAssessment,
    type UcColors,
  } from "$lib/dashboard/timeline";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";
  import type { NewProposal, ProposalItem, ProposalVoteChoice } from "$lib/proposals/data";
  import { applyVotesUpdate } from "$lib/proposals/live";
  import {
    closeProposalApi,
    createProposalApi,
    fetchProposals,
    voteProposalApi,
  } from "$lib/proposals/service";
  import { subscribeAssessmentChanges, subscribeProposalChanges } from "$lib/realtime/socket";
  import { replaceById } from "$lib/utils/collections";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let assessments = $state<DashboardAssessment[]>([]);
  let proposals = $state<ProposalItem[]>([]);
  let loadState = $state<"loading" | "ready" | "error">("loading");
  let actionError = $state<string | null>(null);
  let activeAssessmentId = $state<string | null>(null);
  let activeTab = $state<"open" | "concluded">("open");
  let selectedOpenId = $state<string | null>(null);
  let selectedConcludedId = $state<string | null>(null);
  let isAddAssessmentOpen = $state(false);
  let isOpenProposalOpen = $state(false);
  let proposalInitialAssessmentId = $state<string | null>(null);
  let isClosingProposal = $state(false);

  async function refreshAssessments() {
    try {
      assessments = await fetchAssessments();
    } catch (err) {
      console.error("[avaliacoes] Erro ao sincronizar avaliações:", err);
    }
  }

  async function refreshProposals() {
    try {
      proposals = await fetchProposals();
    } catch (err) {
      console.error("[avaliacoes] Erro ao sincronizar propostas:", err);
    }
  }

  onMount(() => {
    const unsubAssessments = subscribeAssessmentChanges(() => {
      void refreshAssessments();
    });
    const unsubProposals = subscribeProposalChanges({
      onVotes: (update) => {
        proposals = applyVotesUpdate(proposals, update);
      },
      onLifecycleChange: () => {
        void refreshProposals();
      },
    });
    return () => {
      unsubAssessments();
      unsubProposals();
    };
  });

  onMount(async () => {
    profile = loadOnboardingState();
    await loadData();
  });

  async function loadData() {
    loadState = "loading";
    try {
      const [loadedAssessments, loadedProposals] = await Promise.all([
        fetchAssessments(),
        fetchProposals(),
      ]);
      assessments = loadedAssessments;
      proposals = loadedProposals;
      loadState = "ready";
    } catch (err) {
      console.error("[avaliacoes] Erro ao carregar dados da API:", err);
      loadState = "error";
    }
  }

  const canOpenProposal = $derived(userHasRole(page.data.user, "delegate", "admin"));
  const isAdmin = $derived(userHasRole(page.data.user, "admin"));
  const openProposals = $derived(proposals.filter((item) => item.status === "open"));
  const concludedProposals = $derived(proposals.filter((item) => item.status !== "open"));

  const activeOpenIndex = $derived(
    Math.max(
      0,
      openProposals.findIndex((item) => item.id === selectedOpenId)
    )
  );
  const activeOpenProposal = $derived(openProposals[activeOpenIndex] ?? null);

  function stepOpenProposal(delta: -1 | 1) {
    if (openProposals.length <= 1) return;
    const next =
      openProposals[(activeOpenIndex + delta + openProposals.length) % openProposals.length];
    if (next) selectedOpenId = next.id;
  }

  const activeAssessment = $derived(
    assessments.find((item) => item.id === activeAssessmentId) ?? null
  );
  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const tracks = $derived(buildTimelineTracks(profile.units, assessments));
  const personalWeeks = $derived(buildSemesterWeeks(assessments));
  const currentWeek = $derived(getReferenceWeek(personalWeeks));

  const upcoming = $derived(sortByDate(assessments.filter((item) => item.week >= currentWeek)));
  const nextAssessment = $derived(upcoming[0] ?? null);
  const nextLabel = $derived(
    nextAssessment
      ? `${nextAssessment.title} de ${nextAssessment.unitAcronym}, ${getWeekdayShort(nextAssessment.date).toLowerCase()}`
      : ""
  );
  const peakWeek = $derived(
    personalWeeks.reduce<(typeof personalWeeks)[number] | null>(
      (best, week) => (week.count > (best?.count ?? 0) ? week : best),
      null
    )
  );
  const pendingAssessments = $derived(upcoming.filter((item) => item.status === "pending"));
  const highlightId = $derived(
    assessments.find((item) => isProposalTargetAssessment(item, activeOpenProposal))?.id ?? null
  );
  const colorsByAcronym = $derived(
    new Map(tracks.map((track) => [track.acronym.toUpperCase(), track.colors]))
  );

  function colorsFor(item: DashboardAssessment): UcColors {
    return colorsByAcronym.get(item.unitAcronym.toUpperCase()) ?? getUcColors(0);
  }

  async function handleVote(choice: ProposalVoteChoice) {
    if (!activeOpenProposal) return;
    actionError = null;
    try {
      const updated = await voteProposalApi(activeOpenProposal.id, choice);
      proposals = replaceById(proposals, updated);
    } catch (err) {
      console.error("[avaliacoes] Erro ao votar na proposta:", err);
      actionError = "Não foi possível registar o teu voto. Tenta novamente.";
    }
  }

  async function handleCreateProposal(proposal: NewProposal) {
    actionError = null;
    try {
      const created = await createProposalApi(proposal);
      proposals = [created, ...proposals];
      activeTab = "open";
      selectedOpenId = created.id;
    } catch (err) {
      console.error("[avaliacoes] Erro ao criar proposta:", err);
      actionError = "Não foi possível abrir a votação. Verifica os dados e tenta novamente.";
    }
  }

  async function handleAddAssessment(assessment: NewAssessment) {
    actionError = null;
    try {
      const created = await createAssessmentApi(assessment);
      assessments = sortByDate([...assessments, created]);
    } catch (err) {
      console.error("[avaliacoes] Erro ao criar avaliação:", err);
      actionError = "Não foi possível adicionar a avaliação. Tenta novamente.";
    }
  }

  async function handleCloseProposal() {
    if (!activeOpenProposal || isClosingProposal) return;
    isClosingProposal = true;
    actionError = null;
    try {
      const closed = await closeProposalApi(activeOpenProposal.id);
      proposals = replaceById(proposals, closed);
    } catch (err) {
      console.error("[avaliacoes] Erro ao encerrar votação:", err);
      actionError = err instanceof Error ? err.message : "Não foi possível encerrar a votação.";
    } finally {
      isClosingProposal = false;
    }
  }

  async function handleConfirmAssessment(id: string) {
    actionError = null;
    try {
      const updated = await confirmAssessmentApi(id);
      assessments = replaceById(assessments, updated);
    } catch (err) {
      console.error("[avaliacoes] Erro ao confirmar avaliação:", err);
      actionError = "Não foi possível confirmar a data desta avaliação.";
    }
  }

  async function handleContestAssessment(id: string) {
    actionError = null;
    try {
      const updated = await contestAssessmentApi(id);
      assessments = replaceById(assessments, updated);
    } catch (err) {
      console.error("[avaliacoes] Erro ao contestar avaliação:", err);
      actionError = "Não foi possível contestar a data desta avaliação.";
    }
  }
</script>

<svelte:head>
  <title>Avaliações · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={profile.userName}
  unitsCount={tracks.length}
  assessmentsCount={assessments.length}
  bleed
  secondaryAction={canOpenProposal
    ? {
        label: "Abrir votação",
        icon: "vote",
        onclick: () => {
          isOpenProposalOpen = true;
        },
      }
    : undefined}
  onAddAssessment={() => {
    isAddAssessmentOpen = true;
  }}
>
  <div class="ava">
    <div class="ava-main">
      <PageHeading
        title="Avaliações"
        description="Quantas avaliações tens em cada semana, o que vem a seguir e o que a turma está a decidir."
        meta={{
          title: `Semana ${String(currentWeek).padStart(2, "0")} / ${SEMESTER_WEEKS}`,
          detail: SEMESTER_LABEL,
        }}
      />

      {#if actionError}
        <div class="banner-slot">
          <FeedbackBanner
            tone="error"
            message={actionError}
            onDismiss={() => (actionError = null)}
          />
        </div>
      {/if}

      {#if loadState !== "ready"}
        <PageStatusState
          loading={loadState === "loading"}
          error={loadState === "error" ? "Não foi possível carregar as avaliações." : null}
          loadingLabel="A carregar as avaliações…"
          onRetry={loadData}
        />
      {:else if activeTab === "concluded"}
        <ConcludedProposalDetail
          proposals={concludedProposals}
          selectedId={selectedConcludedId}
          onSelect={(id) => {
            selectedConcludedId = selectedConcludedId === id ? null : id;
          }}
          onBack={() => {
            activeTab = "open";
          }}
        />
      {:else}
        <SemesterKpiStrip
          {nextAssessment}
          {nextLabel}
          {peakWeek}
          pendingCount={pendingAssessments.length}
        />

        <div class="chart">
          <SemesterLoadChart weeks={personalWeeks} {currentWeek} />
        </div>

        <UpcomingAssessmentsList
          {assessments}
          {currentWeek}
          {colorsFor}
          {highlightId}
          onSelect={(assessment) => {
            activeAssessmentId = assessment.id;
          }}
        />
      {/if}
    </div>

    <ProposalVotePanel
      proposal={activeOpenProposal}
      currentIndex={activeOpenIndex}
      totalCount={openProposals.length}
      {pendingAssessments}
      concludedCount={concludedProposals.length}
      canClose={isAdmin}
      isClosing={isClosingProposal}
      onPrev={() => stepOpenProposal(-1)}
      onNext={() => stepOpenProposal(1)}
      onVote={handleVote}
      onCloseProposal={handleCloseProposal}
      onSelectPending={(assessment) => {
        activeAssessmentId = assessment.id;
      }}
      onOpenProposal={canOpenProposal
        ? () => {
            isOpenProposalOpen = true;
          }
        : undefined}
      onViewConcluded={() => {
        activeTab = "concluded";
      }}
    />
  </div>
</AppShell>

<AssessmentDetailDrawer
  assessment={activeAssessment}
  weekCount={activeAssessment
    ? (personalWeeks.find((w) => w.week === activeAssessment.week)?.count ?? 1)
    : 1}
  onClose={() => {
    activeAssessmentId = null;
  }}
  onConfirm={handleConfirmAssessment}
  onContest={handleContestAssessment}
  onProposeChange={canOpenProposal
    ? (target) => {
        activeAssessmentId = null;
        proposalInitialAssessmentId = target.id;
        isOpenProposalOpen = true;
      }
    : undefined}
/>

<OpenProposalModal
  open={isOpenProposalOpen}
  {assessments}
  authorName={profile.userName}
  initialAssessmentId={proposalInitialAssessmentId}
  onClose={() => {
    isOpenProposalOpen = false;
    proposalInitialAssessmentId = null;
  }}
  onCreate={handleCreateProposal}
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
  .ava {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    flex: 1;
  }

  .ava-main {
    padding: var(--space-6) var(--space-5) var(--space-8);
    min-width: 0;
  }

  .banner-slot {
    margin-top: var(--space-4);
  }

  .ava-main > :global(.facts) {
    margin-top: 1.625rem;
  }

  .chart {
    margin: 2.125rem 0 2.5rem;
  }

  @media (min-width: 960px) {
    .ava {
      grid-template-columns: minmax(0, 1fr) 23.75rem;
      align-items: stretch;
    }

    .ava-main {
      padding: var(--space-10) var(--space-10) 4.5rem;
    }
  }
</style>
