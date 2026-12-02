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
  import ConcludedProposalsList from "$lib/components/proposals/ConcludedProposalsList.svelte";
  import OpenProposalModal from "$lib/components/proposals/OpenProposalModal.svelte";
  import ProposalDeadlineCard from "$lib/components/proposals/ProposalDeadlineCard.svelte";
  import ProposalDetailCard from "$lib/components/proposals/ProposalDetailCard.svelte";
  import ProposalVotePanel from "$lib/components/proposals/ProposalVotePanel.svelte";
  import ProposalVotingCard from "$lib/components/proposals/ProposalVotingCard.svelte";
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
  import { applyVotesUpdate, subscribeToProposalVotes } from "$lib/proposals/live";
  import { createProposalApi, fetchProposals, voteProposalApi } from "$lib/proposals/service";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let assessments = $state<DashboardAssessment[]>([]);
  let proposals = $state<ProposalItem[]>([]);
  let loadState = $state<"loading" | "ready" | "error">("loading");
  let activeAssessmentId = $state<string | null>(null);
  let activeTab = $state<"open" | "concluded">("open");
  let selectedOpenId = $state<string | null>(null);
  let selectedConcludedId = $state<string | null>(null);
  let isAddAssessmentOpen = $state(false);
  let isOpenProposalOpen = $state(false);

  // Votação ao vivo: atualiza as contagens quando outro utilizador vota
  onMount(() =>
    subscribeToProposalVotes((update) => {
      proposals = applyVotesUpdate(proposals, update);
    })
  );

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

  // Só delegados (e admin) podem abrir votações
  const canOpenProposal = $derived(userHasRole(page.data.user, "delegate", "admin"));

  const openProposals = $derived(proposals.filter((item) => item.status === "open"));
  const concludedProposals = $derived(proposals.filter((item) => item.status !== "open"));

  const activeOpenIndex = $derived.by(() => {
    if (openProposals.length === 0) return 0;
    const idx = openProposals.findIndex((item) => item.id === selectedOpenId);
    return Math.max(idx, 0);
  });
  const activeOpenProposal = $derived(openProposals[activeOpenIndex] ?? null);

  function handleSelectProposalIndex(index: number) {
    const target = openProposals[index];
    if (target) selectedOpenId = target.id;
  }

  function handlePrevProposal() {
    if (openProposals.length <= 1) return;
    handleSelectProposalIndex((activeOpenIndex - 1 + openProposals.length) % openProposals.length);
  }

  function handleNextProposal() {
    if (openProposals.length <= 1) return;
    handleSelectProposalIndex((activeOpenIndex + 1) % openProposals.length);
  }

  const activeConcludedProposal = $derived(
    concludedProposals.find((item) => item.id === selectedConcludedId) ?? null
  );
  const activeAssessment = $derived(
    activeAssessmentId ? (assessments.find((item) => item.id === activeAssessmentId) ?? null) : null
  );

  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const tracks = $derived(buildTimelineTracks(profile.units, assessments));
  const unitsCount = $derived(tracks.length);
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
    try {
      const updated = await voteProposalApi(activeOpenProposal.id, choice);
      proposals = proposals.map((item) => (item.id === updated.id ? updated : item));
    } catch (err) {
      console.error("[avaliacoes] Erro ao votar na proposta:", err);
    }
  }

  async function handleCreateProposal(proposal: ProposalItem) {
    try {
      const created = await createProposalApi(proposal);
      proposals = [created, ...proposals];
      activeTab = "open";
      selectedOpenId = created.id;
    } catch (err) {
      console.error("[avaliacoes] Erro ao criar proposta:", err);
    }
  }

  async function handleAddAssessment(assessment: DashboardAssessment) {
    try {
      const created = await createAssessmentApi(assessment);
      assessments = [...assessments, created].sort((a, b) => a.date.localeCompare(b.date));
    } catch (err) {
      console.error("[avaliacoes] Erro ao criar avaliação:", err);
    }
  }

  async function handleConfirmAssessment(id: string) {
    try {
      const updated = await confirmAssessmentApi(id);
      assessments = assessments.map((item) => (item.id === updated.id ? updated : item));
    } catch (err) {
      console.error("[avaliacoes] Erro ao confirmar avaliação:", err);
    }
  }

  async function handleContestAssessment(id: string) {
    try {
      const updated = await contestAssessmentApi(id);
      assessments = assessments.map((item) => (item.id === updated.id ? updated : item));
    } catch (err) {
      console.error("[avaliacoes] Erro ao contestar avaliação:", err);
    }
  }
</script>

<svelte:head>
  <title>Avaliações · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={profile.userName}
  {unitsCount}
  assessmentsCount={upcoming.length}
  notificationsCount={0}
  bleed
  onOpenProposal={canOpenProposal
    ? () => {
        isOpenProposalOpen = true;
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

      {#if loadState === "loading"}
        <div class="state" role="status">
          <span class="spinner" aria-hidden="true"></span>
          A carregar as avaliações…
        </div>
      {:else if loadState === "error"}
        <div class="state error" role="alert">
          <strong>Não foi possível carregar as avaliações.</strong>
          <span>Verifica a ligação e tenta outra vez.</span>
          <button type="button" class="retry" onclick={loadData}>Tentar outra vez</button>
        </div>
      {:else if activeTab === "concluded"}
        <div class="concluded">
          <button
            type="button"
            class="back"
            onclick={() => {
              activeTab = "open";
            }}
          >
            ← Voltar às avaliações
          </button>
          <ConcludedProposalsList
            proposals={concludedProposals}
            selectedId={activeConcludedProposal?.id ?? null}
            onSelect={(id) => {
              selectedConcludedId = selectedConcludedId === id ? null : id;
            }}
          />

          {#if activeConcludedProposal}
            <ProposalDetailCard proposal={activeConcludedProposal} />
            <div class="bottom-grid">
              <ProposalVotingCard proposal={activeConcludedProposal} onVote={handleVote} />
              <ProposalDeadlineCard proposal={activeConcludedProposal} />
            </div>
          {/if}
        </div>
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
      onPrev={handlePrevProposal}
      onNext={handleNextProposal}
      onVote={handleVote}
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
/>

<OpenProposalModal
  open={isOpenProposalOpen}
  {assessments}
  authorName={profile.userName}
  onClose={() => {
    isOpenProposalOpen = false;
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

  .ava-main > :global(.facts) {
    margin-top: 1.625rem;
  }

  .chart {
    margin: 2.125rem 0 2.5rem;
  }

  .concluded {
    margin-top: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  .back,
  .retry {
    align-self: flex-start;
    padding: 0;
    border: 0;
    background: none;
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    text-decoration: underline;
    text-decoration-color: var(--color-primary);
    text-decoration-thickness: 2px;
    text-underline-offset: 4px;
  }

  .bottom-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-6);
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

  .state.error strong {
    color: var(--color-danger);
  }

  .retry {
    align-self: center;
    margin-top: var(--space-2);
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

  @media (hover: hover) and (pointer: fine) {
    .back:hover,
    .retry:hover {
      text-decoration-color: var(--color-text);
    }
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

    h1 {
      font-size: 2.375rem;
    }

    .wkno {
      text-align: right;
    }

    .bottom-grid {
      grid-template-columns: minmax(0, 1.9fr) minmax(0, 1fr);
    }
  }
</style>
