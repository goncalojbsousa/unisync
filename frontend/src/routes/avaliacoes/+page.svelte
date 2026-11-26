<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { userHasRole } from "$lib/auth/roles";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AssessmentDetailDrawer from "$lib/components/dashboard/AssessmentDetailDrawer.svelte";
  import ProposalHighlightCard from "$lib/components/dashboard/ProposalHighlightCard.svelte";
  import UpcomingAssessmentsCard from "$lib/components/dashboard/UpcomingAssessmentsCard.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import ConcludedProposalsList from "$lib/components/proposals/ConcludedProposalsList.svelte";
  import LoadSimulatorCard from "$lib/components/proposals/LoadSimulatorCard.svelte";
  import OpenProposalModal from "$lib/components/proposals/OpenProposalModal.svelte";
  import ProposalDeadlineCard from "$lib/components/proposals/ProposalDeadlineCard.svelte";
  import ProposalDetailCard from "$lib/components/proposals/ProposalDetailCard.svelte";
  import ProposalVotingCard from "$lib/components/proposals/ProposalVotingCard.svelte";
  import {
    buildSemesterWeeks,
    type DashboardAssessment,
    pickInitialWeek,
  } from "$lib/dashboard/data";
  import {
    confirmAssessmentApi,
    contestAssessmentApi,
    createAssessmentApi,
    fetchAssessments,
  } from "$lib/dashboard/service";
  import { buildTimelineTracks } from "$lib/dashboard/timeline";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";
  import {
    buildBaselineSimulatorWeeks,
    type ProposalItem,
    type ProposalVoteChoice,
  } from "$lib/proposals/data";
  import { applyVotesUpdate, subscribeToProposalVotes } from "$lib/proposals/live";
  import { createProposalApi, fetchProposals, voteProposalApi } from "$lib/proposals/service";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let assessments = $state<DashboardAssessment[]>([]);
  let proposals = $state<ProposalItem[]>([]);
  let selectedWeek = $state<number>(9);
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

    try {
      const [loadedAssessments, loadedProposals] = await Promise.all([
        fetchAssessments(),
        fetchProposals(),
      ]);
      assessments = loadedAssessments;
      proposals = loadedProposals;
    } catch (err) {
      console.error("[avaliacoes] Erro ao carregar dados da API:", err);
    }

    selectedWeek = pickInitialWeek(buildSemesterWeeks(assessments));
  });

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
    const nextIndex = (activeOpenIndex - 1 + openProposals.length) % openProposals.length;
    handleSelectProposalIndex(nextIndex);
  }

  function handleNextProposal() {
    if (openProposals.length <= 1) return;
    const nextIndex = (activeOpenIndex + 1) % openProposals.length;
    handleSelectProposalIndex(nextIndex);
  }
  const activeConcludedProposal = $derived(
    concludedProposals.find((item) => item.id === selectedConcludedId) ?? null
  );
  const displayedProposal = $derived(
    activeTab === "open" ? activeOpenProposal : activeConcludedProposal
  );
  const activeAssessment = $derived(
    activeAssessmentId ? (assessments.find((item) => item.id === activeAssessmentId) ?? null) : null
  );

  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const tracks = $derived(buildTimelineTracks(profile.units, assessments));
  const unitsCount = $derived(tracks.length);
  const personalWeeks = $derived(buildSemesterWeeks(assessments));
  const simulatorBeforeWeeks = $derived(
    displayedProposal
      ? buildBaselineSimulatorWeeks(personalWeeks, displayedProposal)
      : personalWeeks
  );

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
      selectedWeek = created.week;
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
  notificationsCount={0}
  onOpenProposal={canOpenProposal
    ? () => {
        isOpenProposalOpen = true;
      }
    : undefined}
  onAddAssessment={() => {
    isAddAssessmentOpen = true;
  }}
>
  <header class="hero-row">
    <div class="hero">
      <p class="eyebrow">AVALIAÇÕES · 1.º SEMESTRE 2025/26</p>
      <h1 class="heading">Avaliações e propostas</h1>
      <p class="subtitle">
        Consulta as avaliações de cada semana, compara o impacto na carga e participa nas votações
        da turma.
      </p>
    </div>

    <div class="tabs-bar" role="tablist" aria-label="Estado das propostas">
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "open"}
        class="tab-btn"
        class:active={activeTab === "open"}
        onclick={() => {
          activeTab = "open";
        }}
      >
        Em votação · {openProposals.length}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "concluded"}
        class="tab-btn"
        class:active={activeTab === "concluded"}
        onclick={() => {
          activeTab = "concluded";
        }}
      >
        Concluídas · {concludedProposals.length}
      </button>
    </div>
  </header>

  {#if activeTab === "open"}
    <LoadSimulatorCard
      beforeWeeks={simulatorBeforeWeeks}
      fromWeek={activeOpenProposal?.currentWeek ?? null}
      toWeek={activeOpenProposal?.proposedWeek ?? null}
    />

    <div class="overview-grid">
      <UpcomingAssessmentsCard
        {assessments}
        {tracks}
        {selectedWeek}
        onSelectWeek={(week) => {
          selectedWeek = week;
        }}
        onSelectAssessment={(assessment) => {
          activeAssessmentId = assessment.id;
        }}
      />

      <ProposalHighlightCard
        proposal={activeOpenProposal}
        currentIndex={activeOpenIndex}
        totalCount={openProposals.length}
        onPrev={handlePrevProposal}
        onNext={handleNextProposal}
        onSelectIndex={handleSelectProposalIndex}
        onVote={handleVote}
        onOpenProposal={() => {
          isOpenProposalOpen = true;
        }}
        onViewConcluded={concludedProposals.length > 0
          ? () => {
              activeTab = "concluded";
            }
          : undefined}
      />
    </div>
  {:else}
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
  {/if}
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
  .hero-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-4);
    flex-wrap: wrap;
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

  .tabs-bar {
    display: inline-flex;
    width: fit-content;
    padding: 0.25rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    box-shadow: var(--shadow-tactile-xs);
    gap: 0.2rem;
    flex-shrink: 0;
  }

  .tab-btn {
    border: none;
    background: transparent;
    padding: 0.45rem 0.95rem;
    border-radius: var(--radius-sm);
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-secondary);
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .tab-btn.active {
    background-color: var(--color-text);
    color: var(--color-surface);
  }

  .overview-grid,
  .bottom-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-6);
    align-items: stretch;
  }

  @media (min-width: 960px) {
    .overview-grid {
      grid-template-columns: minmax(0, 1.35fr) minmax(20rem, 0.95fr);
    }

    .bottom-grid {
      grid-template-columns: minmax(0, 1.9fr) minmax(0, 1fr);
    }
  }
</style>
