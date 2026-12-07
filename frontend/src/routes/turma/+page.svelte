<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { userHasRole } from "$lib/auth/roles";
  import { createClassPageState } from "$lib/class/state.svelte";
  import ClassDelegateSection from "$lib/components/class/ClassDelegateSection.svelte";
  import ClassMemberDrawer from "$lib/components/class/ClassMemberDrawer.svelte";
  import ClassMembersList from "$lib/components/class/ClassMembersList.svelte";
  import ClassUnitsList from "$lib/components/class/ClassUnitsList.svelte";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AssessmentDetailDrawer from "$lib/components/dashboard/AssessmentDetailDrawer.svelte";
  import CreateElectionModal from "$lib/components/elections/CreateElectionModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import TeacherPicker from "$lib/components/teacher/TeacherPicker.svelte";
  import FeedbackBanner from "$lib/components/ui/FeedbackBanner.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import PageStatusState from "$lib/components/ui/PageStatusState.svelte";
  import { buildTimelineTracks } from "$lib/dashboard/timeline";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";

  const classState = createClassPageState();
  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let isAddAssessmentOpen = $state(false);

  onMount(() => classState.subscribeRealtime());

  onMount(async () => {
    profile = loadOnboardingState();
    await classState.load();
  });

  const currentUserId = $derived((page.data.user as { id?: string } | null)?.id ?? null);
  const isAdmin = $derived(userHasRole(page.data.user, "admin"));
  const canManage = $derived(userHasRole(page.data.user, "admin", "teacher"));
  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const tracks = $derived(buildTimelineTracks(profile.units, classState.assessments));
  const classPickerFields = $derived(classState.buildClassPickerFields(isAdmin));
</script>

<svelte:head>
  <title>Turma · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={profile.userName}
  unitsCount={tracks.length}
  assessmentsCount={classState.assessments.length}
  bleed
  secondaryAction={canManage && classState.activeElection?.status !== "open"
    ? {
        label: "Abrir eleição",
        icon: "election",
        onclick: classState.openCreateElection,
      }
    : undefined}
  onAddAssessment={() => {
    isAddAssessmentOpen = true;
  }}
>
  <div class="turma">
    <div class="turma-main">
      <div class="head">
        <div>
          <h1>Turma</h1>
          <p>
            {classState.overview
              ? `${classState.overview.courseName} · ${classState.overview.curricularYear}.º ano, ${classState.overview.baseClass}.`
              : "Representação da turma, unidades curriculares partilhadas e colegas."}
          </p>
        </div>
        {#if classState.overview}
          <div class="meta-col num">
            <strong>{classState.overview.courseCode} · {classState.overview.baseClass}</strong>
            <span>{classState.overview.termLabel}</span>
          </div>
        {/if}
      </div>

      {#if classState.actionError}
        <div class="banner-slot">
          <FeedbackBanner
            tone="error"
            message={classState.actionError}
            onDismiss={() => {
              classState.actionError = null;
            }}
          />
        </div>
      {/if}

      {#if classState.loadState !== "ready" || !classState.overview}
        <PageStatusState
          loading={classState.loadState === "loading"}
          error={classState.loadState === "error"
            ? "Não foi possível carregar os dados da turma."
            : null}
          loadingLabel="A carregar dados da turma…"
          onRetry={classState.load}
        />
      {:else}
        {#if classPickerFields.length > 0}
          <div class="pick-wrap">
            <TeacherPicker
              fields={classPickerFields}
              values={{
                course: classState.selectedCourseCode,
                year: classState.selectedYear,
                class: classState.selectedClassName,
              }}
              onchange={classState.pickClass}
            />
          </div>
        {/if}

        <section class="facts" aria-label="Resumo da turma">
          <div class="fact">
            <MonoLabel tone={classState.overview.delegate ? "calm" : "mid"} dot>Delegado</MonoLabel>
            <strong>{classState.overview.delegate?.name ?? "Por eleger"}</strong>
          </div>
          <div class="fact">
            <MonoLabel>Estudantes</MonoLabel>
            <strong class="num">
              {classState.overview.membersCount}
              {classState.overview.membersCount === 1 ? "inscrito" : "inscritos"}
            </strong>
          </div>
          <div class="fact">
            <MonoLabel tone={classState.totalPending > 0 ? "mid" : "calm"} dot>
              UCs da turma
            </MonoLabel>
            <strong class="num">
              {classState.overview.units.length} UCs{classState.totalPending > 0
                ? ` · ${classState.totalPending} pendentes`
                : ""}
            </strong>
          </div>
        </section>

        <div class="sections">
          <ClassUnitsList
            units={classState.overview.units}
            onSelectPendingUnit={classState.selectPendingUnit}
          />
          <ClassMembersList
            members={classState.overview.members}
            totalCount={classState.overview.membersCount}
            onSelectMember={(member) => classState.openMember(member.id)}
          />
        </div>
      {/if}
    </div>

    <ClassDelegateSection
      delegate={classState.overview?.delegate ?? null}
      overview={classState.overview}
      openProposals={classState.openProposals}
      totalPending={classState.totalPending}
      activeElection={classState.activeElection}
      {currentUserId}
      {canManage}
      isVoting={classState.isVoting}
      isNominating={classState.isNominating}
      isClosing={classState.isClosingElection}
      onVote={classState.voteInElection}
      onNominate={(pitch) => classState.nominateCandidate(pitch, profile.studentNumber)}
      onCloseElection={classState.closeElection}
      onOpenCreateElection={classState.openCreateElection}
    />
  </div>
</AppShell>

<ClassMemberDrawer
  member={classState.selectedMember}
  overview={classState.overview}
  onClose={classState.closeMember}
/>

<AssessmentDetailDrawer
  assessment={classState.activeAssessment}
  weekCount={classState.activeAssessment
    ? (classState.personalWeeks.find((w) => w.week === classState.activeAssessment?.week)?.count ??
      1)
    : 1}
  onClose={classState.closeAssessment}
  onConfirm={classState.confirmAssessment}
  onContest={classState.contestAssessment}
/>

<CreateElectionModal
  open={classState.isCreateElectionOpen}
  saving={classState.isCreatingElection}
  errorMessage={classState.createElectionError}
  onClose={() => {
    classState.isCreateElectionOpen = false;
  }}
  onCreate={classState.createElection}
/>

<AddAssessmentModal
  open={isAddAssessmentOpen}
  courseId={profile.courseId}
  units={profile.units}
  personalWeeks={classState.personalWeeks}
  onClose={() => {
    isAddAssessmentOpen = false;
  }}
  onAdd={classState.addAssessment}
/>

<style>
  .turma {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    flex: 1;
  }

  .turma-main {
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

  .meta-col {
    font-family: var(--font-mono);
    white-space: nowrap;
  }

  .meta-col strong {
    display: block;
    font-size: var(--text-sm);
    font-weight: 700;
    letter-spacing: 0.04em;
  }

  .meta-col span {
    display: block;
    margin-top: 3px;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .banner-slot {
    margin-top: var(--space-4);
  }

  .pick-wrap {
    margin-top: var(--space-5);
  }

  .facts {
    margin-top: 1.625rem;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    border-top: 1px solid var(--color-border);
    border-bottom: 1px solid var(--color-border);
  }

  .fact {
    padding: 0.875rem 0;
    border-top: 1px solid var(--color-border-subtle);
  }

  .fact:first-child {
    border-top: 0;
  }

  .fact strong {
    display: block;
    margin-top: 6px;
    font-size: 1.0625rem;
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  .sections {
    margin-top: var(--space-8);
    display: flex;
    flex-direction: column;
    gap: var(--space-8);
  }

  @media (min-width: 720px) {
    .head {
      flex-direction: row;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--space-6);
    }

    .meta-col {
      text-align: right;
    }

    .facts {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .fact {
      border-top: 0;
      border-left: 1px solid var(--color-border-subtle);
      padding: 1.125rem var(--space-5);
    }

    .fact:first-child {
      border-left: 0;
      padding-left: 0;
    }
  }

  @media (min-width: 960px) {
    .turma {
      grid-template-columns: minmax(0, 1fr) 24rem;
    }

    .turma-main {
      padding: 2.375rem var(--space-10) 4.5rem;
    }
  }

  @media (min-width: 1200px) {
    .turma {
      grid-template-columns: minmax(0, 1fr) 26.25rem;
    }

    .turma-main {
      padding: 2.5rem var(--space-12) 4.5rem;
    }
  }
</style>
