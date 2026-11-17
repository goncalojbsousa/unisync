<script lang="ts">
import { onMount } from "svelte";
import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
import AppShell from "$lib/components/layout/AppShell.svelte";
import ConcludedProposalsList from "$lib/components/proposals/ConcludedProposalsList.svelte";
import LoadSimulatorCard from "$lib/components/proposals/LoadSimulatorCard.svelte";
import OpenProposalModal from "$lib/components/proposals/OpenProposalModal.svelte";
import ProposalDeadlineCard from "$lib/components/proposals/ProposalDeadlineCard.svelte";
import ProposalDetailCard from "$lib/components/proposals/ProposalDetailCard.svelte";
import ProposalVotingCard from "$lib/components/proposals/ProposalVotingCard.svelte";
import Button from "$lib/components/ui/Button.svelte";
import {
  appendDashboardAssessment,
  buildSemesterWeeks,
  type DashboardAssessment,
  loadDashboardAssessments,
} from "$lib/dashboard/data";
import { formatCourseHeader } from "$lib/onboarding/catalog";
import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";
import {
  buildBaselineSimulatorWeeks,
  castProposalVote,
  DEFAULT_PROPOSALS,
  loadProposals,
  type ProposalItem,
  type ProposalVoteChoice,
  saveProposals,
} from "$lib/proposals/data";

let profile = $state(DEFAULT_ONBOARDING_STATE);
let assessments = $state<DashboardAssessment[]>([]);
let proposals = $state<ProposalItem[]>(DEFAULT_PROPOSALS);
let activeTab = $state<"open" | "concluded">("open");
let selectedOpenId = $state<string | null>(null);
let selectedConcludedId = $state<string | null>(null);
let isAddAssessmentOpen = $state(false);
let isOpenProposalOpen = $state(false);

onMount(() => {
  profile = loadOnboardingState();
  assessments = loadDashboardAssessments();
  proposals = loadProposals();
});

const openProposals = $derived(proposals.filter((item) => item.status === "open"));
const concludedProposals = $derived(proposals.filter((item) => item.status !== "open"));

const activeOpenProposal = $derived(
  openProposals.find((item) => item.id === selectedOpenId) ?? openProposals[0] ?? null
);
const activeConcludedProposal = $derived(
  concludedProposals.find((item) => item.id === selectedConcludedId) ?? null
);
const displayedProposal = $derived(
  activeTab === "open" ? activeOpenProposal : activeConcludedProposal
);

const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
const unitsCount = $derived(profile.units.length);
const personalWeeks = $derived(buildSemesterWeeks(assessments));
const simulatorBeforeWeeks = $derived(
  displayedProposal ? buildBaselineSimulatorWeeks(personalWeeks, displayedProposal) : personalWeeks
);

const heroTitle = $derived(
  activeTab === "open" && activeOpenProposal
    ? `Uma alternativa à semana ${activeOpenProposal.currentWeek}.`
    : "Decisões da turma."
);

function handleVote(choice: ProposalVoteChoice) {
  if (!activeOpenProposal) return;
  const next = proposals.map((item) =>
    item.id === activeOpenProposal.id ? castProposalVote(item, choice) : item
  );
  proposals = next;
  saveProposals(next);
}

function handleCreateProposal(proposal: ProposalItem) {
  const next = [proposal, ...proposals];
  proposals = next;
  saveProposals(next);
  activeTab = "open";
  selectedOpenId = proposal.id;
}

function handleAddAssessment(assessment: DashboardAssessment) {
  assessments = appendDashboardAssessment(assessments, assessment);
}
</script>

<svelte:head>
  <title>Propostas · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={profile.userName}
  {unitsCount}
  notificationsCount={0}
  onOpenProposal={() => {
    isOpenProposalOpen = true;
  }}
  onAddAssessment={() => {
    isAddAssessmentOpen = true;
  }}
>
  <header class="hero">
    <p class="eyebrow">DECISÕES EM CONJUNTO</p>
    <h1 class="heading">{heroTitle}</h1>
    <p class="subtitle">Compara o impacto na tua carga e participa na proposta da turma.</p>
  </header>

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

  {#if activeTab === "open"}
    {#if openProposals.length > 1}
      <div class="proposal-switcher" role="group" aria-label="Escolher proposta em votação">
        {#each openProposals as item (item.id)}
          <button
            type="button"
            class="switcher-pill"
            class:active={activeOpenProposal?.id === item.id}
            onclick={() => {
              selectedOpenId = item.id;
            }}
          >
            {item.unitAcronym} · Sem. {item.currentWeek} → {item.proposedWeek}
          </button>
        {/each}
      </div>
    {/if}

    {#if activeOpenProposal}
      <ProposalDetailCard proposal={activeOpenProposal} />

      <LoadSimulatorCard
        beforeWeeks={simulatorBeforeWeeks}
        fromWeek={activeOpenProposal.currentWeek}
        toWeek={activeOpenProposal.proposedWeek}
      />

      <div class="bottom-grid">
        <ProposalVotingCard proposal={activeOpenProposal} onVote={handleVote} />
        <ProposalDeadlineCard proposal={activeOpenProposal} />
      </div>
    {:else}
      <section class="empty-card">
        <strong class="empty-title">Sem propostas em votação neste momento</strong>
        <p class="empty-desc">
          Quando existir sobrecarga numa semana, a delegada pode abrir uma votação para propor uma
          data alternativa ao docente.
        </p>
        <div class="empty-action">
          <Button
            onclick={() => {
              isOpenProposalOpen = true;
            }}
          >
            Abrir votação
          </Button>
        </div>
      </section>
    {/if}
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

  .heading {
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

  .tabs-bar {
    display: inline-flex;
    width: fit-content;
    padding: 0.2rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border);
    box-shadow: var(--shadow-tactile-xs);
    gap: 0.2rem;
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

  .proposal-switcher {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .switcher-pill {
    padding: 0.35rem 0.75rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface-card);
    box-shadow: var(--shadow-tactile-xs);
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 600;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast),
      transform var(--transition-fast);
  }

  .switcher-pill:hover {
    transform: translateY(-1px);
    background-color: var(--color-surface);
    border-color: var(--color-border-strong);
  }

  .switcher-pill.active {
    background-color: var(--color-text);
    border-color: var(--color-text);
    color: var(--color-surface);
  }

  .bottom-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-6);
    align-items: stretch;
  }

  .empty-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    padding: var(--space-10) var(--space-6);
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-3);
  }

  .empty-title {
    font-size: var(--text-base);
    color: var(--color-text);
  }

  .empty-desc {
    margin: 0;
    max-width: 30rem;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    line-height: 1.5;
  }

  .empty-action {
    margin-top: var(--space-2);
  }

  @media (min-width: 960px) {
    .bottom-grid {
      grid-template-columns: minmax(0, 1.9fr) minmax(0, 1fr);
    }
  }
</style>
