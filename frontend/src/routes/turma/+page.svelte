<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { userHasRole } from "$lib/auth/roles";
  import { type ClassOverview, fetchClassOverview } from "$lib/class/service";
  import ClassDelegateSection from "$lib/components/class/ClassDelegateSection.svelte";
  import ClassMembersList from "$lib/components/class/ClassMembersList.svelte";
  import ClassUnitsList from "$lib/components/class/ClassUnitsList.svelte";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import CreateElectionModal from "$lib/components/elections/CreateElectionModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import FeedbackBanner from "$lib/components/ui/FeedbackBanner.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import PageStatusState from "$lib/components/ui/PageStatusState.svelte";
  import { buildSemesterWeeks, type DashboardAssessment } from "$lib/dashboard/data";
  import { createAssessmentApi, fetchAssessments } from "$lib/dashboard/service";
  import { buildTimelineTracks } from "$lib/dashboard/timeline";
  import {
    addElectionCandidateApi,
    type CreateElectionPayload,
    closeElectionApi,
    createElectionApi,
    type ElectionItem,
    fetchElections,
    voteElectionApi,
  } from "$lib/elections/service";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let overview = $state<ClassOverview | null>(null);
  let elections = $state<ElectionItem[]>([]);
  let assessments = $state<DashboardAssessment[]>([]);
  let loadState = $state<"loading" | "ready" | "error">("loading");
  let actionError = $state<string | null>(null);

  let isVoting = $state(false);
  let isNominating = $state(false);
  let isClosing = $state(false);
  let isCreateOpen = $state(false);
  let isCreating = $state(false);
  let createError = $state<string | null>(null);
  let isAddAssessmentOpen = $state(false);

  onMount(async () => {
    profile = loadOnboardingState();
    await loadData();
  });

  async function loadData() {
    loadState = "loading";
    try {
      const [loadedOverview, loadedElections, loadedAssessments] = await Promise.all([
        fetchClassOverview(),
        fetchElections(),
        fetchAssessments(),
      ]);
      overview = loadedOverview;
      elections = loadedElections;
      assessments = loadedAssessments;
      loadState = "ready";
    } catch (err) {
      console.error("[turma] Erro ao carregar dados:", err);
      loadState = "error";
    }
  }

  const currentUserId = $derived((page.data.user as { id?: string } | null)?.id ?? null);
  const canManage = $derived(userHasRole(page.data.user, "admin", "teacher"));
  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const tracks = $derived(buildTimelineTracks(profile.units, assessments));
  const personalWeeks = $derived(buildSemesterWeeks(assessments));
  const totalPending = $derived(
    overview ? overview.units.reduce((sum, u) => sum + u.pendingCount, 0) : 0
  );

  const activeElection = $derived.by(() => {
    const matching = overview
      ? elections.filter(
          (item) =>
            item.courseCode === overview?.courseCode &&
            item.curricularYear === overview?.curricularYear
        )
      : elections;
    const pool = matching.length > 0 ? matching : elections;
    return pool.find((item) => item.status === "open") ?? pool[0] ?? null;
  });

  function replaceElection(updated: ElectionItem) {
    elections = elections.map((item) => (item.id === updated.id ? updated : item));
  }

  async function handleVote(candidateUserId: string) {
    if (!activeElection) return;
    isVoting = true;
    actionError = null;
    try {
      const updated = await voteElectionApi(activeElection.id, candidateUserId);
      replaceElection(updated);
    } catch (err) {
      actionError = err instanceof Error ? err.message : "Não foi possível registar o voto.";
    } finally {
      isVoting = false;
    }
  }

  async function handleNominate(pitch: string) {
    if (!activeElection) return;
    isNominating = true;
    actionError = null;
    try {
      const updated = await addElectionCandidateApi(activeElection.id, {
        studentNumber: profile.studentNumber,
        pitch,
      });
      replaceElection(updated);
    } catch (err) {
      actionError = err instanceof Error ? err.message : "Não foi possível registar a candidatura.";
    } finally {
      isNominating = false;
    }
  }

  async function handleCloseElection() {
    if (!activeElection) return;
    isClosing = true;
    actionError = null;
    try {
      const updated = await closeElectionApi(activeElection.id);
      replaceElection(updated);
      overview = await fetchClassOverview();
    } catch (err) {
      actionError = err instanceof Error ? err.message : "Não foi possível encerrar a eleição.";
    } finally {
      isClosing = false;
    }
  }

  async function handleCreateElection(payload: CreateElectionPayload) {
    isCreating = true;
    createError = null;
    try {
      const created = await createElectionApi(payload);
      elections = [created, ...elections];
      isCreateOpen = false;
    } catch (err) {
      createError = err instanceof Error ? err.message : "Não foi possível abrir a eleição.";
    } finally {
      isCreating = false;
    }
  }

  async function handleAddAssessment(assessment: DashboardAssessment) {
    try {
      const created = await createAssessmentApi(assessment);
      assessments = [...assessments, created].sort((a, b) => a.date.localeCompare(b.date));
      overview = await fetchClassOverview();
    } catch (err) {
      console.error("[turma] Erro ao criar avaliação:", err);
    }
  }
</script>

<svelte:head>
  <title>Turma · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={profile.userName}
  unitsCount={tracks.length}
  assessmentsCount={assessments.length}
  bleed
  secondaryAction={canManage && activeElection?.status !== "open"
    ? {
        label: "Abrir eleição",
        icon: "election",
        onclick: () => {
          createError = null;
          isCreateOpen = true;
        },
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
            {overview
              ? `${overview.courseName} · ${overview.curricularYear}.º ano, ${overview.baseClass}.`
              : "Representação da turma, unidades curriculares partilhadas e colegas."}
          </p>
        </div>
        {#if overview}
          <div class="meta-col num">
            <strong>{overview.courseCode} · {overview.baseClass}</strong>
            <span>{overview.termLabel}</span>
          </div>
        {/if}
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

      {#if loadState !== "ready" || !overview}
        <PageStatusState
          loading={loadState === "loading"}
          error={loadState === "error" ? "Não foi possível carregar os dados da turma." : null}
          loadingLabel="A carregar dados da turma…"
          onRetry={loadData}
        />
      {:else}
        <section class="facts" aria-label="Resumo da turma">
          <div class="fact">
            <MonoLabel tone={overview.delegate ? "calm" : "mid"} dot>Delegado</MonoLabel>
            <strong>{overview.delegate?.name ?? "Por eleger"}</strong>
          </div>
          <div class="fact">
            <MonoLabel>Estudantes</MonoLabel>
            <strong class="num">
              {overview.membersCount} {overview.membersCount === 1 ? "inscrito" : "inscritos"}
            </strong>
          </div>
          <div class="fact">
            <MonoLabel tone={totalPending > 0 ? "mid" : "calm"} dot>UCs da turma</MonoLabel>
            <strong class="num">
              {overview.units.length} UCs{totalPending > 0 ? ` · ${totalPending} pendentes` : ""}
            </strong>
          </div>
        </section>

        <div class="sections">
          <ClassUnitsList units={overview.units} />
          <ClassMembersList members={overview.members} totalCount={overview.membersCount} />
        </div>
      {/if}
    </div>

    <ClassDelegateSection
      delegate={overview?.delegate ?? null}
      {activeElection}
      {currentUserId}
      {canManage}
      {isVoting}
      {isNominating}
      {isClosing}
      onVote={handleVote}
      onNominate={handleNominate}
      onCloseElection={handleCloseElection}
      onOpenCreateElection={() => {
        createError = null;
        isCreateOpen = true;
      }}
    />
  </div>
</AppShell>

<CreateElectionModal
  open={isCreateOpen}
  saving={isCreating}
  errorMessage={createError}
  onClose={() => {
    isCreateOpen = false;
  }}
  onCreate={handleCreateElection}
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
    margin-top: 2.25rem;
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
  }

  @media (min-width: 960px) {
    .turma {
      grid-template-columns: minmax(0, 1fr) 23.75rem;
      align-items: stretch;
    }

    .turma-main {
      padding: var(--space-10) var(--space-10) 4.5rem;
    }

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
      padding: var(--space-4) var(--space-6);
      border-top: 0;
      border-left: 1px solid var(--color-border);
    }

    .fact:first-child {
      padding-left: 0;
      border-left: 0;
    }
  }
</style>
