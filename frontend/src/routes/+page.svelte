<script lang="ts">
import { onMount } from "svelte";
import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
import AssessmentDetailDrawer from "$lib/components/dashboard/AssessmentDetailDrawer.svelte";
import MultiTrackTimeline from "$lib/components/dashboard/MultiTrackTimeline.svelte";
import ProposalHighlightCard from "$lib/components/dashboard/ProposalHighlightCard.svelte";
import UpcomingAssessmentsCard from "$lib/components/dashboard/UpcomingAssessmentsCard.svelte";
import AppShell from "$lib/components/layout/AppShell.svelte";
import {
  appendDashboardAssessment,
  buildSemesterWeeks,
  type DashboardAssessment,
  loadDashboardAssessments,
  updateDashboardAssessmentStatus,
} from "$lib/dashboard/data";
import {
  buildTimelineTracks,
  getEffectiveAssessmentWeek,
  getSemesterWeekMeta,
} from "$lib/dashboard/timeline";
import { formatCourseHeader } from "$lib/onboarding/catalog";
import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";
import {
  castProposalVote,
  getProposalTotalVotes,
  loadProposals,
  type ProposalItem,
  type ProposalVoteChoice,
  saveProposals,
} from "$lib/proposals/data";

let profile = $state(DEFAULT_ONBOARDING_STATE);
let assessments = $state<DashboardAssessment[]>([]);
let proposals = $state<ProposalItem[]>([]);
let selectedWeek = $state<number>(9);
let simulateProposal = $state(false);
let activeAssessmentId = $state<string | null>(null);
let isAddAssessmentOpen = $state(false);

onMount(() => {
  profile = loadOnboardingState();
  assessments = loadDashboardAssessments();
  proposals = loadProposals();

  const weeks = buildSemesterWeeks(assessments);
  const firstCritical = weeks.find((week) => week.count >= 4);
  if (firstCritical) {
    selectedWeek = firstCritical.week;
  } else {
    const firstNonEmpty = weeks.find((week) => week.count > 0);
    if (firstNonEmpty) selectedWeek = firstNonEmpty.week;
  }
});

function handleAddAssessment(assessment: DashboardAssessment) {
  assessments = appendDashboardAssessment(assessments, assessment);
  selectedWeek = assessment.week;
}

function handleConfirmAssessment(id: string) {
  assessments = updateDashboardAssessmentStatus(assessments, id, "confirmed");
}

function handleContestAssessment(id: string) {
  assessments = updateDashboardAssessmentStatus(assessments, id, "contested");
}

function handleVote(choice: ProposalVoteChoice) {
  if (!openProposal) return;
  const updated = castProposalVote(openProposal, choice);
  proposals = proposals.map((item) => (item.id === updated.id ? updated : item));
  saveProposals(proposals);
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
    isAddAssessmentOpen = true;
  }}
>
  <header class="hero-row">
    <div class="hero">
      <p class="eyebrow">O TEU CALENDÁRIO · 1.º SEMESTRE 2025/26</p>
      <h1 class="greeting">Olá, {firstName}. Vamos planear?</h1>
      <p class="subtitle">{subtitleText}</p>
    </div>

    <div class="kpi-strip" aria-label="Resumo do semestre">
      <div class="kpi-chip">
        <span class="k-label">
          <span class="kpi-dot" aria-hidden="true"></span>
          <span>Semestre</span>
        </span>
        <strong class="k-val">{assessments.length} aval.</strong>
      </div>

      <div class="kpi-chip" class:is-danger={peakWeek.count >= 4}>
        <span class="k-label">
          <span class="kpi-dot" aria-hidden="true"></span>
          <span>{peakWeek.count >= 4 ? "Semana crítica" : "Pico semanal"}</span>
        </span>
        <strong class="k-val">
          S{String(peakWeek.week).padStart(2, "0")} · {peakWeek.count} aval.
        </strong>
      </div>

      {#if openProposal}
        <div class="kpi-chip is-amber">
          <span class="k-label">
            <span class="kpi-dot" aria-hidden="true"></span>
            <span>Votação ativa</span>
          </span>
          <strong class="k-val">{openProposalVotes} / {openProposal.eligibleVotersCount}</strong>
        </div>
      {/if}
    </div>
  </header>

  {#if criticalWeek || simulateProposal}
    <section
      class="alert-banner"
      class:is-resolved={simulateProposal && !criticalWeek}
      aria-label="Alerta de carga semanal"
    >
      <div class="alert-body">
        <div class="alert-title">
          {#if simulateProposal}
            <span>
              ✓ Simulação ativa: {openProposal?.unitAcronym ?? "UC"} movida para a semana
              {openProposal?.proposedWeek ?? 11}
            </span>
            <span class="alert-stamp">Simulação</span>
          {:else if criticalWeek && criticalWeekMeta}
            <span>
              ⚠ Semana {criticalWeek.week} crítica: {criticalWeek.count} avaliações
            </span>
            <span class="alert-stamp alert-stamp-danger">{criticalWeekMeta.range}</span>
          {/if}
        </div>
        <p class="alert-desc">
          {#if simulateProposal}
            A timeline abaixo mostra o impacto previsto caso a proposta seja aprovada.
          {:else if openProposal}
            Várias avaliações acumulam-se na mesma semana. Existe uma proposta aberta para aliviar a carga.
          {:else}
            Tens uma carga elevada nesta semana. Verifica as avaliações agendadas nas pistas abaixo.
          {/if}
        </p>
      </div>

      {#if openProposal}
        <div class="alert-actions">
          <button
            type="button"
            class="alert-btn alert-btn-primary"
            onclick={() => {
              simulateProposal = !simulateProposal;
            }}
          >
            {simulateProposal ? "✕ Sair da simulação" : "⇄ Simular proposta na timeline"}
          </button>
          <a class="alert-btn" href="#proposta">Ver votação →</a>
        </div>
      {/if}
    </section>
  {/if}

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
  />

  <div class="bottom-grid">
    <UpcomingAssessmentsCard
      {assessments}
      {tracks}
      {selectedWeek}
      activeProposal={openProposal}
      {simulateProposal}
      onSelectWeek={(week) => {
        selectedWeek = week;
      }}
      onSelectAssessment={(assessment) => {
        activeAssessmentId = assessment.id;
      }}
    />

    <ProposalHighlightCard proposal={openProposal} onVote={handleVote} />
  </div>
</AppShell>

<AssessmentDetailDrawer
  assessment={activeAssessment}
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
    font-size: clamp(1.35rem, 2vw, 1.7rem);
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

  .kpi-strip {
    display: inline-flex;
    align-items: stretch;
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-tactile-md);
    overflow: hidden;
  }

  .kpi-chip {
    padding: 0.5625rem 1rem;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.125rem;
    min-width: 6.75rem;
  }

  .kpi-chip + .kpi-chip {
    border-left: 1px solid var(--color-border-subtle);
  }

  .k-label {
    font-size: 0.66rem;
    font-weight: 600;
    color: var(--color-text-muted);
    display: inline-flex;
    align-items: center;
    gap: 0.3125rem;
  }

  .kpi-dot {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-border-strong);
    flex-shrink: 0;
  }

  .kpi-chip.is-danger {
    background-color: var(--color-danger-bg);
  }

  .kpi-chip.is-danger .kpi-dot {
    background-color: var(--color-danger);
  }

  .kpi-chip.is-amber .kpi-dot {
    background-color: var(--color-primary);
  }

  .k-val {
    font-family: var(--font-mono);
    font-size: 0.92rem;
    font-weight: 700;
    color: var(--color-text);
    letter-spacing: -0.02em;
  }

  .kpi-chip.is-danger .k-val {
    color: var(--color-load-high-text);
  }

  .alert-banner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: 0.875rem 1.125rem;
    border-radius: var(--radius-md);
    background-color: var(--color-alert-bg);
    border: 1px solid var(--color-alert-border);
    border-left: 3px solid var(--color-load-high-border);
    box-shadow: var(--shadow-tactile-md);
  }

  .alert-banner.is-resolved {
    border-left-color: var(--color-success);
  }

  .alert-body {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .alert-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .alert-stamp {
    padding: 0.15rem 0.5rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-family: var(--font-mono);
    font-size: 0.62rem;
    font-weight: 600;
    text-transform: uppercase;
  }

  .alert-stamp-danger {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
  }

  .alert-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .alert-actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .alert-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.45rem 0.8rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    box-shadow: var(--shadow-tactile-xs);
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--color-text);
    transition:
      transform var(--transition-fast),
      box-shadow var(--transition-fast),
      background-color var(--transition-fast);
  }

  .alert-btn:hover {
    transform: translateY(-1px);
    box-shadow: var(--shadow-tactile-sm);
  }

  .alert-btn-primary {
    background-color: var(--color-primary);
    border-color: var(--color-primary-border);
    box-shadow: var(--shadow-tactile-cta);
  }

  .alert-btn-primary:hover {
    background-color: var(--color-primary-hover);
  }

  .bottom-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-6);
    align-items: stretch;
  }

  @media (min-width: 960px) {
    .bottom-grid {
      grid-template-columns: minmax(0, 1.35fr) minmax(20rem, 0.95fr);
    }
  }
</style>
