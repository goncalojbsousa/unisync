<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { userHasRole } from "$lib/auth/roles";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AssessmentDetailDrawer from "$lib/components/dashboard/AssessmentDetailDrawer.svelte";
  import SemesterKpiStrip from "$lib/components/dashboard/SemesterKpiStrip.svelte";
  import SemesterLoadChart from "$lib/components/dashboard/SemesterLoadChart.svelte";
  import UpcomingAssessmentsList from "$lib/components/dashboard/UpcomingAssessmentsList.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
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
  import type { ProposalItem, ProposalVoteChoice } from "$lib/proposals/data";
  import { applyVotesUpdate } from "$lib/proposals/live";
  import {
    closeProposalApi,
    createProposalApi,
    fetchProposals,
    voteProposalApi,
  } from "$lib/proposals/service";
  import { subscribeAssessmentChanges, subscribeProposalChanges } from "$lib/realtime/socket";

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

  const activeOpenIndex = $derived.by(() => {
    if (openProposals.length === 0) return 0;
    const idx = openProposals.findIndex((item) => item.id === selectedOpenId);
    return Math.max(idx, 0);
  });
  const activeOpenProposal = $derived(openProposals[activeOpenIndex] ?? null);

  function stepOpenProposal(delta: -1 | 1) {
    if (openProposals.length <= 1) return;
    const next =
      openProposals[(activeOpenIndex + delta + openProposals.length) % openProposals.length];
    if (next) selectedOpenId = next.id;
  }

  const activeAssessment = $derived(
    activeAssessmentId ? (assessments.find((item) => item.id === activeAssessmentId) ?? null) : null
  );
  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const tracks = $derived(buildTimelineTracks(profile.units, assessments));
  const personalWeeks = $derived(buildSemesterWeeks(assessments));
  const currentWeek = $derived(getReferenceWeek(personalWeeks));

  const upcoming = $derived(
    assessments
      .filter((item) => item.week >= currentWeek)
      .sort((a, b) => a.date.localeCompare(b.date))
  );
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
    activeOpenProposal
      ? (assessments.find((item) => isProposalTargetAssessment(item, activeOpenProposal))?.id ??
          null)
      : null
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
      proposals = proposals.map((item) => (item.id === updated.id ? updated : item));
    } catch (err) {
      console.error("[avaliacoes] Erro ao votar na proposta:", err);
      actionError = "Não foi possível registar o teu voto. Tenta novamente.";
    }
  }

  async function handleCreateProposal(proposal: ProposalItem) {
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

  async function handleAddAssessment(assessment: DashboardAssessment) {
    actionError = null;
    try {
      const created = await createAssessmentApi(assessment);
      assessments = [...assessments, created].sort((a, b) => a.date.localeCompare(b.date));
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
      proposals = proposals.map((item) => (item.id === closed.id ? closed : item));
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
      assessments = assessments.map((item) => (item.id === updated.id ? updated : item));
    } catch (err) {
      console.error("[avaliacoes] Erro ao confirmar avaliação:", err);
      actionError = "Não foi possível confirmar a data desta avaliação.";
    }
  }

  async function handleContestAssessment(id: string) {
    actionError = null;
    try {
      const updated = await contestAssessmentApi(id);
      assessments = assessments.map((item) => (item.id === updated.id ? updated : item));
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
      <div class="head">
        <div>
          <h1>Avaliações</h1>
          <p>
            Quantas avaliações tens em cada semana, o que vem a seguir e o que a turma está a
            decidir.
          </p>
        </div>
        <div class="wkno num">
          <strong>Semana {String(currentWeek).padStart(2, "0")} / 15</strong>
          <span>1.º semestre</span>
        </div>
      </div>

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
          onVote={handleVote}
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

  .head {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  h1 {
    margin: 0;
    font-size: var(--text-page-title);
    line-height: 1.1;
    letter-spacing: var(--tracking-title);
    font-weight: 800;
  }

  .head p {
    margin: var(--space-2) 0 0;
    font-size: var(--text-page-subtitle);
    color: var(--color-text-muted);
  }

  .wkno {
    font-family: var(--font-mono);
    white-space: nowrap;
  }

  .wkno strong {
    display: block;
    font-size: var(--text-sm);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: 0.04em;
  }

  .wkno span {
    display: block;
    margin-top: 3px;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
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

    .head {
      flex-direction: row;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--space-6);
    }

    .wkno {
      text-align: right;
    }
  }
</style>
