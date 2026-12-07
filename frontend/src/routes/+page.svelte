<script lang="ts">
  import { onMount } from "svelte";
  import {
    buildWeekDays,
    formatDayLabel,
    getDayIndex,
    getTimedPlacement,
    isAllDayAssessment,
  } from "$lib/calendar/week";
  import AssessmentPopover from "$lib/components/calendar/AssessmentPopover.svelte";
  import CalendarToolbar from "$lib/components/calendar/CalendarToolbar.svelte";
  import WeekAgenda from "$lib/components/calendar/WeekAgenda.svelte";
  import WeekCalendar, { type PopoverAnchor } from "$lib/components/calendar/WeekCalendar.svelte";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import MultiTrackTimeline from "$lib/components/dashboard/MultiTrackTimeline.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import FeedbackBanner from "$lib/components/ui/FeedbackBanner.svelte";
  import PageStatusState from "$lib/components/ui/PageStatusState.svelte";
  import {
    type AssessmentType,
    buildSemesterWeeks,
    type DashboardAssessment,
    getLoadLevel,
    getReferenceWeek,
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
    getUcColors,
    isProposalTargetAssessment,
    type UcColors,
  } from "$lib/dashboard/timeline";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";
  import { formatShortProposalDate, type ProposalItem } from "$lib/proposals/data";
  import { applyVotesUpdate } from "$lib/proposals/live";
  import { fetchProposals } from "$lib/proposals/service";
  import { subscribeAssessmentChanges, subscribeProposalChanges } from "$lib/realtime/socket";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let assessments = $state<DashboardAssessment[]>([]);
  let proposals = $state<ProposalItem[]>([]);
  let loadState = $state<"loading" | "ready" | "error">("loading");
  let actionError = $state<string | null>(null);
  let selectedWeek = $state<number>(9);
  let view = $state<"week" | "semester">("week");
  let scope = $state<"mine" | "class">("mine");
  let ucFilter = $state("all");
  let selectedId = $state<string | null>(null);
  let popoverAnchor = $state<PopoverAnchor | null>(null);
  let isAddAssessmentOpen = $state(false);
  let quickAddUnitId = $state<string | null>(null);
  let quickAddDate = $state<string | null>(null);
  let quickAddTime = $state<string | null>(null);
  let quickAddType = $state<AssessmentType | null>(null);

  async function refreshAssessments() {
    try {
      assessments = await fetchAssessments();
    } catch (err) {
      console.error("[calendario] Erro ao sincronizar avaliações:", err);
    }
  }

  async function refreshProposals() {
    try {
      proposals = await fetchProposals();
    } catch (err) {
      console.error("[calendario] Erro ao sincronizar propostas:", err);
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
      selectedWeek = pickInitialWeek(buildSemesterWeeks(assessments));
      loadState = "ready";
    } catch (err) {
      console.error("[calendario] Erro ao carregar dados da API:", err);
      loadState = "error";
    }
  }

  async function handleAddAssessment(assessment: DashboardAssessment) {
    actionError = null;
    try {
      const created = await createAssessmentApi(assessment);
      assessments = [...assessments, created].sort((a, b) => a.date.localeCompare(b.date));
      selectedWeek = created.week;
    } catch (err) {
      console.error("[calendario] Erro ao criar avaliação:", err);
      actionError = "Não foi possível adicionar a avaliação. Tenta novamente.";
    }
  }

  async function handleConfirmAssessment(id: string) {
    actionError = null;
    try {
      const updated = await confirmAssessmentApi(id);
      assessments = assessments.map((item) => (item.id === updated.id ? updated : item));
    } catch (err) {
      console.error("[calendario] Erro ao confirmar avaliação:", err);
      actionError = "Não foi possível confirmar a data desta avaliação.";
    }
  }

  async function handleContestAssessment(id: string) {
    actionError = null;
    try {
      const updated = await contestAssessmentApi(id);
      assessments = assessments.map((item) => (item.id === updated.id ? updated : item));
    } catch (err) {
      console.error("[calendario] Erro ao contestar avaliação:", err);
      actionError = "Não foi possível contestar a data desta avaliação.";
    }
  }

  function openCalendarQuickAdd(date: string, time: string, allDay: boolean) {
    closePopover();
    const filteredUnit =
      ucFilter !== "all" ? profile.units.find((u) => u.acronym === ucFilter) : null;
    quickAddUnitId = filteredUnit?.unitId ?? null;
    quickAddDate = date;
    quickAddTime = time;
    quickAddType = allDay ? "Entrega de projeto" : "Teste escrito";
    isAddAssessmentOpen = true;
  }

  function closePopover() {
    selectedId = null;
    popoverAnchor = null;
  }

  function goToWeek(week: number) {
    selectedWeek = Math.min(15, Math.max(1, week));
    closePopover();
  }

  function goToToday() {
    goToWeek(getReferenceWeek(buildSemesterWeeks(assessments)));
  }

  const openProposal = $derived(proposals.find((item) => item.status === "open") ?? null);
  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const tracks = $derived(buildTimelineTracks(profile.units, assessments));
  const classLabel = $derived(profile.units.find((u) => !u.isRetake)?.className || "Turma");

  const visibleAcronyms = $derived.by(() => {
    let list = scope === "class" ? tracks.filter((t) => !t.isRetake) : tracks;
    if (ucFilter !== "all") list = list.filter((t) => t.acronym === ucFilter);
    return new Set(list.map((t) => t.acronym.toUpperCase()));
  });

  const visibleTracks = $derived(
    tracks.filter((t) => visibleAcronyms.has(t.acronym.toUpperCase()))
  );
  const filteredAssessments = $derived(
    assessments.filter((item) => visibleAcronyms.has(item.unitAcronym.toUpperCase()))
  );
  const weekDays = $derived(buildWeekDays(selectedWeek));
  const weekAssessments = $derived(
    filteredAssessments.filter((item) => getDayIndex(item.date, weekDays) >= 0)
  );
  const weekLevel = $derived(getLoadLevel(weekAssessments.length));
  const selectedAssessment = $derived(
    selectedId ? (assessments.find((item) => item.id === selectedId) ?? null) : null
  );
  const personalWeeks = $derived(buildSemesterWeeks(assessments));
  const colorsByAcronym = $derived(
    new Map(tracks.map((track) => [track.acronym.toUpperCase(), track.colors]))
  );

  const selectedVote = $derived(
    selectedAssessment &&
      openProposal &&
      isProposalTargetAssessment(selectedAssessment, openProposal)
      ? {
          proposedLabel: formatShortProposalDate(openProposal.proposedDate),
          votesFor: openProposal.votesFor,
          votesAgainst: openProposal.votesAgainst,
        }
      : null
  );

  function colorsFor(item: DashboardAssessment): UcColors {
    return colorsByAcronym.get(item.unitAcronym.toUpperCase()) ?? getUcColors(0);
  }

  function voteNoteFor(item: DashboardAssessment): string | null {
    if (!isProposalTargetAssessment(item, openProposal) || !openProposal) return null;
    return `A turma está a votar mudar para ${formatShortProposalDate(openProposal.proposedDate)}`;
  }

  function whenLabelFor(item: DashboardAssessment): string {
    const day = weekDays[getDayIndex(item.date, weekDays)];
    const dayLabel = day ? formatDayLabel(day) : `${item.day} ${item.month.toLowerCase()}`;
    if (isAllDayAssessment(item)) return `${dayLabel}${item.time ? `, até ${item.time}` : ""}`;
    const placement = getTimedPlacement(item);
    return `${dayLabel}, ${item.time}${placement ? ` às ${placement.endLabel}` : ""}`;
  }
</script>

<svelte:head>
  <title>Calendário · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={profile.userName}
  unitsCount={tracks.length}
  assessmentsCount={assessments.length}
  wide
  onAddAssessment={() => {
    quickAddUnitId = null;
    quickAddDate = null;
    quickAddTime = null;
    quickAddType = null;
    isAddAssessmentOpen = true;
  }}
>
  <div class="calendar-page">
    <CalendarToolbar
      {tracks}
      {classLabel}
      bind:scope
      bind:ucFilter
      bind:view
      {selectedWeek}
      {weekDays}
      {weekLevel}
      showLoadPill={loadState === "ready"}
      onGoToWeek={goToWeek}
      onGoToToday={goToToday}
      onViewChange={closePopover}
    />

    {#if actionError}
      <div class="banner-slot">
        <FeedbackBanner tone="error" message={actionError} onDismiss={() => (actionError = null)} />
      </div>
    {/if}

    {#if loadState !== "ready"}
      <PageStatusState
        loading={loadState === "loading"}
        error={loadState === "error" ? "Não foi possível carregar as avaliações." : null}
        loadingLabel="A carregar o calendário…"
        onRetry={loadData}
      />
    {:else if view === "semester"}
      <MultiTrackTimeline
        tracks={visibleTracks}
        assessments={filteredAssessments}
        {selectedWeek}
        activeProposal={openProposal}
        simulateProposal={false}
        onSelectWeek={(week) => {
          goToWeek(week);
          view = "week";
        }}
        onSelectAssessment={(assessment) => {
          goToWeek(assessment.week);
          view = "week";
        }}
        onQuickAdd={({ unitId, week, date }) => {
          selectedWeek = week;
          quickAddUnitId = unitId;
          quickAddDate = date;
          quickAddTime = null;
          quickAddType = null;
          isAddAssessmentOpen = true;
        }}
      />
    {:else}
      {#if weekAssessments.length === 0}
        <p class="empty-note">
          Sem avaliações nesta semana{ucFilter !== "all" ? ` para ${ucFilter}` : ""}.
        </p>
      {/if}

      <div class="desktop-only">
        <WeekCalendar
          days={weekDays}
          assessments={weekAssessments}
          {selectedId}
          {colorsFor}
          {voteNoteFor}
          onselect={(assessment, anchor) => {
            selectedId = assessment.id;
            popoverAnchor = anchor;
          }}
          onQuickAdd={({ date, time, allDay }) => openCalendarQuickAdd(date, time, allDay)}
        >
          {#snippet popover()}
            {#if selectedAssessment && popoverAnchor}
              <AssessmentPopover
                assessment={selectedAssessment}
                colors={colorsFor(selectedAssessment)}
                whenLabel={whenLabelFor(selectedAssessment)}
                anchor={popoverAnchor}
                vote={selectedVote}
                onClose={closePopover}
                onConfirm={handleConfirmAssessment}
                onContest={handleContestAssessment}
              />
            {/if}
          {/snippet}
        </WeekCalendar>
      </div>

      <div class="mobile-only">
        <WeekAgenda
          days={weekDays}
          assessments={weekAssessments}
          {selectedId}
          {colorsFor}
          {voteNoteFor}
          onselect={(assessment) => {
            selectedId = assessment.id;
            popoverAnchor = null;
          }}
          onQuickAdd={(date) => openCalendarQuickAdd(date, "10:00", false)}
        />
        {#if selectedAssessment && !popoverAnchor}
          <AssessmentPopover
            assessment={selectedAssessment}
            colors={colorsFor(selectedAssessment)}
            whenLabel={whenLabelFor(selectedAssessment)}
            vote={selectedVote}
            onClose={closePopover}
            onConfirm={handleConfirmAssessment}
            onContest={handleContestAssessment}
          />
        {/if}
      </div>

      <div class="legend">
        {#each visibleTracks as track (track.acronym)}
          <span><i style={`background-color: ${track.colors.color};`}></i>{track.acronym}</span>
        {/each}
        <span><i class="pending"></i>Por confirmar</span>
      </div>
    {/if}
  </div>
</AppShell>

<AddAssessmentModal
  open={isAddAssessmentOpen}
  courseId={profile.courseId}
  units={profile.units}
  {personalWeeks}
  initialUnitId={quickAddUnitId}
  initialDate={quickAddDate}
  initialTime={quickAddTime}
  initialType={quickAddType}
  onClose={() => {
    isAddAssessmentOpen = false;
    quickAddUnitId = null;
    quickAddDate = null;
    quickAddTime = null;
    quickAddType = null;
  }}
  onAdd={handleAddAssessment}
/>

<style>
  .calendar-page {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .banner-slot {
    margin-bottom: var(--space-3);
  }

  .empty-note {
    margin: 0 0 var(--space-3);
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .desktop-only {
    display: none;
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3) 1.125rem;
    margin-top: 0.875rem;
    font-size: var(--text-xs);
    font-weight: 500;
    color: var(--color-text-muted);
  }

  .legend span {
    display: inline-flex;
    align-items: center;
    gap: 0.4375rem;
  }

  .legend i {
    width: 0.625rem;
    height: 0.625rem;
    border-radius: 3px;
  }

  .legend i.pending {
    background-color: var(--color-surface);
    border: 1px dashed var(--color-text-decor);
  }

  @media (min-width: 960px) {
    .desktop-only {
      display: block;
    }

    .mobile-only {
      display: none;
    }
  }
</style>
