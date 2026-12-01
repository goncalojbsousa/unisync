<script lang="ts">
  import { onMount } from "svelte";
  import {
    buildWeekDays,
    formatDayLabel,
    formatWeekRange,
    getDayIndex,
    getLoadPillTone,
    getTimedPlacement,
    isAllDayAssessment,
  } from "$lib/calendar/week";
  import AssessmentPopover from "$lib/components/calendar/AssessmentPopover.svelte";
  import UcFilter from "$lib/components/calendar/UcFilter.svelte";
  import WeekAgenda from "$lib/components/calendar/WeekAgenda.svelte";
  import WeekCalendar, { type PopoverAnchor } from "$lib/components/calendar/WeekCalendar.svelte";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import MultiTrackTimeline from "$lib/components/dashboard/MultiTrackTimeline.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import Pill from "$lib/components/ui/Pill.svelte";
  import SegmentedControl from "$lib/components/ui/SegmentedControl.svelte";
  import {
    buildSemesterWeeks,
    type DashboardAssessment,
    getLoadLevel,
    getLoadLevelLabel,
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
  import { applyVotesUpdate, subscribeToProposalVotes } from "$lib/proposals/live";
  import { fetchProposals } from "$lib/proposals/service";

  type View = "week" | "semester";
  type Scope = "mine" | "class";

  const VIEW_OPTIONS = [
    { value: "week", label: "Semana" },
    { value: "semester", label: "Semestre" },
  ] as const;

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let assessments = $state<DashboardAssessment[]>([]);
  let proposals = $state<ProposalItem[]>([]);
  let loadState = $state<"loading" | "ready" | "error">("loading");
  let selectedWeek = $state<number>(9);
  let view = $state<View>("week");
  let scope = $state<Scope>("mine");
  let ucFilter = $state("all");
  let selectedId = $state<string | null>(null);
  let popoverAnchor = $state<PopoverAnchor | null>(null);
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
  const upcomingCount = $derived(assessments.length);

  const colorsByAcronym = $derived(
    new Map(tracks.map((track) => [track.acronym.toUpperCase(), track.colors]))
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
  assessmentsCount={upcomingCount}
  notificationsCount={0}
  wide
  onAddAssessment={() => {
    quickAddUnitId = null;
    quickAddDate = null;
    isAddAssessmentOpen = true;
  }}
>
  <div class="calendar-page">
    <div class="cal-top">
      <h1 class="page-title">Calendário</h1>
      <nav class="tabs" aria-label="Vistas">
        <button
          type="button"
          class:on={scope === "mine"}
          aria-pressed={scope === "mine"}
          onclick={() => {
            scope = "mine";
          }}
        >
          O meu calendário
        </button>
        <button
          type="button"
          class:on={scope === "class"}
          aria-pressed={scope === "class"}
          onclick={() => {
            scope = "class";
          }}
        >
          {classLabel}
        </button>
        <a href="/avaliacoes">Carga do semestre</a>
      </nav>
      <div class="filter-slot"><UcFilter {tracks} bind:value={ucFilter} /></div>
    </div>

    <div class="toolbar">
      <div class="tb-title">
        {#if view === "week"}
          <div class="week-nav">
            <button
              type="button"
              aria-label="Semana anterior"
              disabled={selectedWeek <= 1}
              onclick={() => goToWeek(selectedWeek - 1)}
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="m10 4-4 4 4 4"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
            <button type="button" class="today" onclick={goToToday}>Hoje</button>
            <button
              type="button"
              aria-label="Semana seguinte"
              disabled={selectedWeek >= 15}
              onclick={() => goToWeek(selectedWeek + 1)}
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="m6 4 4 4-4 4"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </div>
          <h2 class="num">Semana {selectedWeek} <span>· {formatWeekRange(weekDays)}</span></h2>
          {#if loadState === "ready"}
            <Pill tone={getLoadPillTone(weekLevel)}>{getLoadLevelLabel(weekLevel)}</Pill>
          {/if}
        {:else}
          <h2>Semestre <span>· 15 semanas, 15 set. a 28 dez.</span></h2>
        {/if}
      </div>
      <SegmentedControl
        options={VIEW_OPTIONS}
        bind:value={view}
        label="Período"
        onchange={closePopover}
      />
    </div>

    {#if loadState === "loading"}
      <div class="state" role="status">
        <span class="spinner" aria-hidden="true"></span>
        A carregar o calendário…
      </div>
    {:else if loadState === "error"}
      <div class="state error" role="alert">
        <strong>Não foi possível carregar as avaliações.</strong>
        <span>Verifica a ligação e tenta outra vez.</span>
        <button type="button" class="retry" onclick={loadData}>Tentar outra vez</button>
      </div>
    {:else if view === "semester"}
      <MultiTrackTimeline
        tracks={tracks.filter((t) => visibleAcronyms.has(t.acronym.toUpperCase()))}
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
        >
          {#snippet popover()}
            {#if selectedAssessment && popoverAnchor}
              {@const vote =
                openProposal && isProposalTargetAssessment(selectedAssessment, openProposal)
                  ? {
                      proposedLabel: formatShortProposalDate(openProposal.proposedDate),
                      votesFor: openProposal.votesFor,
                      votesAgainst: openProposal.votesAgainst,
                    }
                  : null}
              <AssessmentPopover
                assessment={selectedAssessment}
                colors={colorsFor(selectedAssessment)}
                whenLabel={whenLabelFor(selectedAssessment)}
                anchor={popoverAnchor}
                {vote}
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
        />
        {#if selectedAssessment && !popoverAnchor}
          {@const vote =
            openProposal && isProposalTargetAssessment(selectedAssessment, openProposal)
              ? {
                  proposedLabel: formatShortProposalDate(openProposal.proposedDate),
                  votesFor: openProposal.votesFor,
                  votesAgainst: openProposal.votesAgainst,
                }
              : null}
          <AssessmentPopover
            assessment={selectedAssessment}
            colors={colorsFor(selectedAssessment)}
            whenLabel={whenLabelFor(selectedAssessment)}
            {vote}
            onClose={closePopover}
            onConfirm={handleConfirmAssessment}
            onContest={handleContestAssessment}
          />
        {/if}
      </div>

      <div class="legend">
        {#each tracks.filter((t) =>
          visibleAcronyms.has(t.acronym.toUpperCase())
        ) as track (track.acronym)}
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
  onClose={() => {
    isAddAssessmentOpen = false;
    quickAddUnitId = null;
    quickAddDate = null;
  }}
  onAdd={handleAddAssessment}
/>

<style>
  .calendar-page {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .cal-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3) var(--space-5);
    border-bottom: 1px solid var(--color-border);
  }

  .page-title {
    margin: 0;
    font-size: 1.75rem;
    line-height: 1.15;
    letter-spacing: var(--tracking-title);
    font-weight: 800;
  }

  .tabs {
    order: 3;
    width: 100%;
    display: flex;
    gap: 1.375rem;
    overflow-x: auto;
    white-space: nowrap;
    scrollbar-width: none;
  }

  .tabs button,
  .tabs a {
    display: block;
    padding: 0 2px 0.875rem;
    margin-bottom: -1px;
    border: 0;
    border-bottom: 2px solid transparent;
    background: none;
    font-size: 0.90625rem;
    font-weight: 600;
    color: var(--color-text-muted);
    transition: color var(--transition-fast);
  }

  .tabs .on {
    color: var(--color-text);
    border-bottom-color: var(--color-primary);
  }

  .filter-slot {
    margin-left: auto;
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin: 1.125rem 0 0.875rem;
  }

  .tb-title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3) 0.875rem;
    width: 100%;
  }

  .tb-title h2 {
    margin: 0;
    font-size: 1.0625rem;
    font-weight: 750;
    letter-spacing: -0.015em;
  }

  .tb-title h2 span {
    font-weight: 500;
    color: var(--color-text-muted);
  }

  .week-nav {
    display: inline-flex;
    align-items: center;
    height: var(--button-height);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  .week-nav button {
    height: 100%;
    padding: 0 0.625rem;
    border: 0;
    border-radius: var(--radius-md);
    background: none;
    color: var(--color-text-secondary);
    display: grid;
    place-items: center;
    transition:
      background-color var(--transition-fast),
      transform var(--transition-press);
  }

  .week-nav button:active:not(:disabled) {
    transform: var(--press-scale);
  }

  .week-nav button:disabled {
    color: var(--color-text-decor);
    cursor: not-allowed;
  }

  .week-nav svg {
    width: 1rem;
    height: 1rem;
  }

  .week-nav .today {
    padding: 0 var(--space-1);
    font-size: 0.84375rem;
    font-weight: 600;
    color: var(--color-text);
  }

  .state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-2);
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
    margin-top: var(--space-2);
    border: 0;
    background: none;
    font-weight: 700;
    color: var(--color-text);
    text-decoration: underline;
    text-decoration-color: var(--color-primary);
    text-decoration-thickness: 2px;
    text-underline-offset: 4px;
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

  .empty-note {
    margin: 0 0 var(--space-3);
    font-size: 0.84375rem;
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
    font-size: 0.78125rem;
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

  @media (hover: hover) and (pointer: fine) {
    .tabs button:not(.on):hover,
    .tabs a:hover {
      color: var(--color-text-secondary);
    }

    .week-nav button:hover:not(:disabled) {
      background-color: var(--color-bg-subtle);
    }

    .retry:hover {
      text-decoration-color: var(--color-text);
    }
  }

  @media (min-width: 960px) {
    .cal-top {
      flex-wrap: nowrap;
      align-items: flex-end;
      gap: 2.25rem;
    }

    .page-title {
      padding-bottom: var(--space-3);
    }

    .tabs {
      order: 0;
      width: auto;
      gap: 1.875rem;
      overflow: visible;
    }

    .filter-slot {
      margin: 0 0 0.625rem auto;
    }

    .tb-title {
      width: auto;
    }

    .tb-title h2 {
      font-size: 1.1875rem;
    }

    .desktop-only {
      display: block;
    }

    .mobile-only {
      display: none;
    }
  }
</style>
