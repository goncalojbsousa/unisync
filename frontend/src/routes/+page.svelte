<script lang="ts">
  import { onMount } from "svelte";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AssessmentDetailDrawer from "$lib/components/dashboard/AssessmentDetailDrawer.svelte";
  import HeroAlertBanner from "$lib/components/dashboard/HeroAlertBanner.svelte";
  import MultiTrackTimeline from "$lib/components/dashboard/MultiTrackTimeline.svelte";
  import SemesterKpiStrip from "$lib/components/dashboard/SemesterKpiStrip.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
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
  import {
    buildTimelineTracks,
    getEffectiveAssessmentWeek,
    getSemesterWeekMeta,
  } from "$lib/dashboard/timeline";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";
  import { getProposalTotalVotes, type ProposalItem } from "$lib/proposals/data";
  import { applyVotesUpdate, subscribeToProposalVotes } from "$lib/proposals/live";
  import { fetchProposals } from "$lib/proposals/service";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let assessments = $state<DashboardAssessment[]>([]);
  let proposals = $state<ProposalItem[]>([]);
  let selectedWeek = $state<number>(9);
  let simulateProposal = $state(false);
  let activeAssessmentId = $state<string | null>(null);
  let isAddAssessmentOpen = $state(false);
  let quickAddUnitId = $state<string | null>(null);
  let quickAddDate = $state<string | null>(null);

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
      console.error("[calendario] Erro ao carregar dados da API:", err);
    }

    selectedWeek = pickInitialWeek(buildSemesterWeeks(assessments));
  });

  async function handleAddAssessment(assessment: DashboardAssessment) {
    try {
      const created = await createAssessmentApi(assessment);
      assessments = [...assessments, created].sort((a, b) => a.date.localeCompare(b.date));
      selectedWeek = created.week;
    } catch (err) {
      console.error("[calendario] Erro ao criar avaliação:", err);
    }
  }

  async function handleConfirmAssessment(id: string) {
    try {
      const updated = await confirmAssessmentApi(id);
      assessments = assessments.map((item) => (item.id === updated.id ? updated : item));
    } catch (err) {
      console.error("[calendario] Erro ao confirmar avaliação:", err);
    }
  }

  async function handleContestAssessment(id: string) {
    try {
      const updated = await contestAssessmentApi(id);
      assessments = assessments.map((item) => (item.id === updated.id ? updated : item));
    } catch (err) {
      console.error("[calendario] Erro ao contestar avaliação:", err);
    }
  }

  const openProposal = $derived(proposals.find((item) => item.status === "open") ?? null);
  const activeAssessment = $derived(
    activeAssessmentId ? (assessments.find((item) => item.id === activeAssessmentId) ?? null) : null
  );

  const firstName = $derived(profile.userName.trim().split(" ")[0] || "Estudante");
  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const tracks = $derived(buildTimelineTracks(profile.units, assessments));
  const unitsCount = $derived(tracks.length);
  const retakeUnits = $derived(profile.units.filter((unit) => unit.isRetake));

  const subtitleText = $derived.by(() => {
    if (unitsCount === 0) {
      return "Ainda não tens unidades curriculares configuradas no teu calendário.";
    }

    const base = `As tuas ${unitsCount} ${unitsCount === 1 ? "UC" : "UCs"}`;
    if (retakeUnits.length === 1) {
      return `${base}, incluindo ${retakeUnits[0].name} em atraso, num só calendário.`;
    }
    if (retakeUnits.length > 1) {
      return `${base}, incluindo ${retakeUnits.length} em atraso, num só calendário.`;
    }
    return `${base} num só calendário.`;
  });

  const effectiveAssessments = $derived(
    assessments.map((item) => ({
      ...item,
      week: getEffectiveAssessmentWeek(item, openProposal, simulateProposal),
    }))
  );

  const personalWeeks = $derived(buildSemesterWeeks(effectiveAssessments));
  const peakWeek = $derived(
    personalWeeks.reduce((best, current) => (current.count > best.count ? current : best), {
      week: 9,
      count: 0,
      level: "low" as const,
    })
  );
  const criticalWeek = $derived(personalWeeks.find((week) => week.count >= 4) ?? null);
  const criticalWeekMeta = $derived(criticalWeek ? getSemesterWeekMeta(criticalWeek.week) : null);
  const openProposalVotes = $derived(openProposal ? getProposalTotalVotes(openProposal) : 0);
</script>

<svelte:head>
  <title>Calendário · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={profile.userName}
  {unitsCount}
  notificationsCount={0}
  onAddAssessment={() => {
    quickAddUnitId = null;
    quickAddDate = null;
    isAddAssessmentOpen = true;
  }}
>
  <header class="hero-row">
    <div class="hero">
      <p class="eyebrow">O TEU CALENDÁRIO · 1.º SEMESTRE 2025/26</p>
      <h1 class="greeting">Olá, {firstName}. Vamos planear?</h1>
      <p class="subtitle">{subtitleText}</p>
    </div>

    <SemesterKpiStrip
      assessmentsCount={assessments.length}
      {peakWeek}
      {openProposalVotes}
      openProposalEligible={openProposal ? openProposal.eligibleVotersCount : null}
    />
  </header>

  <HeroAlertBanner
    {criticalWeek}
    {criticalWeekMeta}
    {openProposal}
    {simulateProposal}
    onToggleSimulation={() => {
      simulateProposal = !simulateProposal;
    }}
  />

  <MultiTrackTimeline
    {tracks}
    {assessments}
    {selectedWeek}
    activeProposal={openProposal}
    {simulateProposal}
    onSelectWeek={(week) => {
      selectedWeek = week;
    }}
    onSelectAssessment={(assessment) => {
      activeAssessmentId = assessment.id;
    }}
    onQuickAdd={({ unitId, week, date }) => {
      selectedWeek = week;
      quickAddUnitId = unitId;
      quickAddDate = date;
      isAddAssessmentOpen = true;
    }}
  />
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

<AddAssessmentModal
  open={isAddAssessmentOpen}
  courseId={profile.courseId}
  units={profile.units}
  {personalWeeks}
  initialUnitId={quickAddUnitId}
  initialDate={quickAddDate}
  onClose={() => {
    isAddAssessmentOpen = false;
    quickAddUnitId = null;
    quickAddDate = null;
  }}
  onAdd={handleAddAssessment}
/>

<style>
  .hero-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-5);
    flex-wrap: wrap;
  }

  .hero {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .eyebrow {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 0.66rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--color-text-muted);
  }

  .greeting {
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
  }
</style>
