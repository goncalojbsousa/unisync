<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import ConcludedProposalDetail from "$lib/components/proposals/ConcludedProposalDetail.svelte";
  import CandidateDateCard from "$lib/components/teacher/CandidateDateCard.svelte";
  import ClassProposalCard from "$lib/components/teacher/ClassProposalCard.svelte";
  import CompareDatesCard from "$lib/components/teacher/CompareDatesCard.svelte";
  import ProposalDetailDrawer from "$lib/components/teacher/ProposalDetailDrawer.svelte";
  import TeacherPicker from "$lib/components/teacher/TeacherPicker.svelte";
  import WeekLoadContextCard from "$lib/components/teacher/WeekLoadContextCard.svelte";
  import PageStatusState from "$lib/components/ui/PageStatusState.svelte";
  import { buildTimelineTracks } from "$lib/dashboard/timeline";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";
  import { subscribeAssessmentChanges, subscribeProposalChanges } from "$lib/realtime/socket";
  import { createTeacherPageState } from "$lib/teacher/state.svelte";

  const teacher = createTeacherPageState();
  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let isAddAssessmentOpen = $state(false);
  let activeTab = $state<"overview" | "concluded">("overview");
  let selectedConcludedId = $state<string | null>(null);

  onMount(() => {
    const unsubAssessments = subscribeAssessmentChanges(() => {
      void teacher.refreshAssessments();
    });
    const unsubProposals = subscribeProposalChanges({
      onVotes: (update) => teacher.applyVotes(update),
      onLifecycleChange: () => {
        void teacher.refreshProposals();
      },
    });
    return () => {
      unsubAssessments();
      unsubProposals();
    };
  });

  onMount(async () => {
    profile = loadOnboardingState();
    await teacher.load();
  });

  const teacherName = $derived(
    (page.data.user as { name?: string } | null)?.name?.trim() || profile.userName || "Docente"
  );
  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const tracks = $derived(buildTimelineTracks(profile.units, teacher.assessments));
</script>

<svelte:head>
  <title>Vista docente · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={teacherName}
  userRoleLabel="Docente · UNIPVC"
  unitsCount={tracks.length}
  assessmentsCount={teacher.assessments.length}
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
          <strong>Semana {String(teacher.todayWeek).padStart(2, "0")} / 15</strong>
          <span>{teacherName}</span>
        </div>
      </div>

      {#if teacher.isLoading || teacher.loadFailed}
        <PageStatusState
          loading={teacher.isLoading}
          error={teacher.loadFailed ? "Não foi possível carregar as avaliações do servidor." : null}
          loadingLabel="A carregar avaliações e carga agregada da turma…"
          onRetry={teacher.load}
        />
      {:else if activeTab === "concluded"}
        <ConcludedProposalDetail
          proposals={teacher.concludedProposals}
          selectedId={selectedConcludedId}
          backLabel="← Voltar à vista docente"
          onSelect={(id) => {
            selectedConcludedId = selectedConcludedId === id ? null : id;
          }}
          onBack={() => {
            activeTab = "overview";
          }}
        />
      {:else if !teacher.selectedAssessment}
        <div class="empty-state">
          <strong>Ainda não existem avaliações registadas</strong>
          <span>
            Adiciona uma avaliação para simular a carga semanal agregada da turma antes de confirmar
            a data oficial.
          </span>
        </div>
      {:else}
        <div class="pick-wrap">
          <TeacherPicker
            fields={teacher.pickFields}
            values={{
              unit: teacher.activeUnitAcronym,
              class: teacher.activeClassScope,
              assessment: teacher.selectedAssessment.id,
            }}
            onchange={teacher.handlePick}
          />
        </div>

        <div class="chart">
          <WeekLoadContextCard
            distributions={teacher.distributions}
            currentWeek={teacher.selectedAssessment.week}
            candidateWeek={teacher.candidateWeek}
            todayWeek={teacher.todayWeek}
            classLabel={teacher.activeClassScope}
          />
        </div>

        <section class="decide">
          <CandidateDateCard
            currentDate={teacher.selectedAssessment.date}
            candidateDate={teacher.candidateDate}
            candidateTime={teacher.candidateTime}
            weekTone={teacher.weekTone}
            onSelectDate={(dateIso) => {
              teacher.candidateDate = dateIso;
            }}
            onChangeTime={(time) => {
              teacher.candidateTime = time;
            }}
          />

          <CompareDatesCard
            items={teacher.comparisonItems}
            candidateDate={teacher.candidateDate}
            unitAcronym={teacher.selectedAssessment.unitAcronym}
            assessmentType={teacher.selectedAssessment.type}
            totalStudents={teacher.totalStudents}
            saving={teacher.isSavingOfficial}
            feedbackMessage={teacher.feedbackMessage}
            errorMessage={teacher.errorMessage}
            onSelectDate={(dateIso) => {
              teacher.candidateDate = dateIso;
            }}
            onConfirmOfficial={teacher.confirmOfficial}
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
          Dados agregados de {teacher.totalStudents} calendários da {teacher.activeClassScope}.
          Nenhum estudante é identificado. Atualizado hoje, {teacher.lastUpdatedAt}.
        </p>
      {/if}
    </div>

    <ClassProposalCard
      proposal={teacher.activeProposal}
      currentIndex={teacher.activeProposalIndex}
      totalCount={teacher.openProposals.length}
      concludedCount={teacher.concludedProposals.length}
      deciding={teacher.isDecidingProposal}
      effect={teacher.proposalEffect}
      unitAcronym={teacher.activeUnitAcronym}
      unitAssessments={teacher.unitAssessments}
      onPrev={() => teacher.stepProposal(-1)}
      onNext={() => teacher.stepProposal(1)}
      onAccept={(proposal) => teacher.decideProposal(proposal.id, true)}
      onReject={(proposal) => teacher.decideProposal(proposal.id, false)}
      onViewDetails={(proposal) => teacher.openDrawer(proposal.id)}
      onViewConcluded={() => {
        activeTab = "concluded";
      }}
    />
  </div>
</AppShell>

<ProposalDetailDrawer
  proposal={teacher.drawerProposal}
  deciding={teacher.isDecidingProposal}
  onClose={teacher.closeDrawer}
  onDecide={teacher.decideProposal}
/>

<AddAssessmentModal
  open={isAddAssessmentOpen}
  courseId={profile.courseId}
  units={profile.units}
  personalWeeks={teacher.personalWeeks}
  onClose={() => {
    isAddAssessmentOpen = false;
  }}
  onAdd={teacher.addAssessment}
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

  .empty-state {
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

  .empty-state strong {
    color: var(--color-text);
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

    .who {
      text-align: right;
    }

    .decide {
      grid-template-columns: 18.25rem minmax(0, 1fr);
      gap: var(--space-10);
    }
  }
</style>
