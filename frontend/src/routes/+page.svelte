<script lang="ts">
import { onMount } from "svelte";
import ProposalHighlightCard from "$lib/components/dashboard/ProposalHighlightCard.svelte";
import SemesterLoadCard from "$lib/components/dashboard/SemesterLoadCard.svelte";
import UpcomingAssessmentsCard from "$lib/components/dashboard/UpcomingAssessmentsCard.svelte";
import AppShell from "$lib/components/layout/AppShell.svelte";
import {
  type ActiveProposal,
  buildSemesterWeeks,
  type DashboardAssessment,
} from "$lib/dashboard/data";
import { getCourseLabel } from "$lib/onboarding/catalog";
import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";

let profile = $state(DEFAULT_ONBOARDING_STATE);
let assessments = $state<DashboardAssessment[]>([]);
let activeProposal = $state<ActiveProposal | null>(null);
let selectedWeek = $state<number | null>(null);

onMount(() => {
  profile = loadOnboardingState();
});

const firstName = $derived(profile.userName.trim().split(" ")[0] || "Estudante");
const courseHeader = $derived(
  `${getCourseLabel(profile.courseId)} · ${profile.curricularYear}.º ano`
);
const unitsCount = $derived(profile.units.length);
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

const personalWeeks = $derived(buildSemesterWeeks(assessments));
const classWeeks = $derived(buildSemesterWeeks(assessments));
const criticalWeek = $derived(personalWeeks.find((week) => week.count >= 4) ?? null);
</script>

<svelte:head>
  <title>Calendário · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={profile.userName}
  {unitsCount}
  notificationsCount={0}
>
  <header class="hero">
    <p class="eyebrow">O TEU CALENDÁRIO · 1.º SEMESTRE 2025/26</p>
    <h1 class="greeting">Olá, {firstName}. Vamos planear?</h1>
    <p class="subtitle">{subtitleText}</p>
  </header>

  {#if criticalWeek}
    <section class="alert-banner" aria-label="Alerta de semana crítica">
      <div class="alert-left">
        <svg class="alert-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 3L18 17H2L10 3Z"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linejoin="round"
          />
          <path d="M10 8V12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          <circle cx="10" cy="14.5" r="0.9" fill="currentColor" />
        </svg>

        <div class="alert-copy">
          <strong class="alert-title">
            Semana {criticalWeek.week} crítica: {criticalWeek.count} avaliações
          </strong>
          <span class="alert-desc">
            Tens uma carga elevada nesta semana. Verifica as avaliações agendadas.
          </span>
        </div>
      </div>

      {#if activeProposal}
        <a class="alert-action" href="#proposta">
          <span aria-hidden="true">→</span>
          <span>Ver proposta</span>
        </a>
      {/if}
    </section>
  {/if}

  <SemesterLoadCard
    {personalWeeks}
    {classWeeks}
    {selectedWeek}
    onSelectWeek={(week) => {
      selectedWeek = week;
    }}
  />

  <div class="bottom-grid">
    <UpcomingAssessmentsCard
      {assessments}
      units={profile.units}
      {selectedWeek}
      onClearWeek={() => {
        selectedWeek = null;
      }}
    />

    <ProposalHighlightCard proposal={activeProposal} />
  </div>
</AppShell>

<style>
  .hero {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .eyebrow {
    margin: 0;
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--color-text-muted);
  }

  .greeting {
    margin: 0;
    font-size: var(--text-2xl);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--color-text);
    line-height: 1.15;
  }

  .subtitle {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .alert-banner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-4) var(--space-5);
    border-radius: var(--radius-lg);
    background-color: var(--color-alert-bg);
    border: 1px solid var(--color-alert-border);
  }

  .alert-left {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
  }

  .alert-icon {
    width: 1.25rem;
    height: 1.25rem;
    color: var(--color-danger);
    flex-shrink: 0;
    margin-top: 0.1rem;
  }

  .alert-copy {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .alert-title {
    font-size: var(--text-sm);
    color: var(--color-danger);
  }

  .alert-desc {
    font-size: var(--text-xs);
    color: var(--color-danger);
  }

  .alert-action {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: 0.55rem 0.95rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .alert-action:hover {
    background-color: var(--color-bg-subtle);
  }

  .bottom-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-6);
    align-items: start;
  }

  @media (min-width: 960px) {
    .bottom-grid {
      grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr);
    }
  }
</style>
