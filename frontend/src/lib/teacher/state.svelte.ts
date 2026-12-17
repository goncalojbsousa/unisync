import { getSemesterWeek, SEMESTER_WEEKS } from "@unisync/shared/semester";
import type { SelectOption } from "$lib/components/ui/SelectInput.svelte";
import {
  buildSemesterWeeks,
  type DashboardAssessment,
  getReferenceWeek,
  type NewAssessment,
  sortByDate,
} from "$lib/dashboard/data";
import {
  createAssessmentApi,
  fetchAssessments,
  fetchClassLoad,
  setAssessmentOfficialApi,
} from "$lib/dashboard/service";
import { DEFAULT_PROPOSAL_DATE } from "$lib/dashboard/timeline";
import { isProposalPending, type ProposalItem } from "$lib/proposals/data";
import { applyVotesUpdate } from "$lib/proposals/live";
import { decideProposalApi, fetchProposals } from "$lib/proposals/service";
import type { ProposalVotesUpdate } from "$lib/realtime/socket";
import { shiftDateByWeeks } from "$lib/teacher/calendar";
import {
  buildCandidateComparisons,
  orderProposalsForTeacher,
  type WeekLoad,
} from "$lib/teacher/load";
import { replaceById } from "$lib/utils/collections";
import { formatClockTime, formatLongDayMonth, toLocalDateIso } from "$lib/utils/dates";

export function createTeacherPageState() {
  let assessments = $state<DashboardAssessment[]>([]);
  let proposals = $state<ProposalItem[]>([]);
  /** Carga da turma por semana, para cada avaliação já consultada. */
  let loadsByAssessment = $state<Record<string, WeekLoad[]>>({});
  let isLoading = $state(true);
  let loadFailed = $state(false);

  let selectedUnitAcronym = $state("");
  let selectedClassScope = $state("");
  let selectedAssessmentId = $state("");
  let candidateDate = $state(DEFAULT_PROPOSAL_DATE);
  let candidateTime = $state("10:00");

  let isSavingOfficial = $state(false);
  let isDecidingProposal = $state(false);
  let selectedProposalId = $state<string | null>(null);
  let drawerProposalId = $state<string | null>(null);
  let feedbackMessage = $state<string | null>(null);
  let errorMessage = $state<string | null>(null);
  let lastUpdatedAt = $state(formatClockTime(new Date()));

  const personalWeeks = $derived(buildSemesterWeeks(assessments));
  const todayWeek = $derived(getReferenceWeek(personalWeeks));

  const unitOptions = $derived.by((): SelectOption[] => {
    const seen = new Map<string, string>();
    for (const item of assessments) {
      if (!seen.has(item.unitAcronym)) seen.set(item.unitAcronym, item.unitName);
    }
    return Array.from(seen.entries()).map(([acronym, name]) => ({
      value: acronym,
      label: `${acronym} · ${name}`,
    }));
  });

  const activeUnitAcronym = $derived.by(() => {
    if (unitOptions.some((o) => o.value === selectedUnitAcronym)) return selectedUnitAcronym;
    const withOpen = proposals.find((p) => p.status === "open");
    if (withOpen && unitOptions.some((o) => o.value === withOpen.unitAcronym)) {
      return withOpen.unitAcronym;
    }
    return unitOptions[0]?.value ?? "";
  });

  const assessmentsInUnit = $derived(
    assessments.filter((item) => item.unitAcronym === activeUnitAcronym)
  );

  const classOptions = $derived.by((): SelectOption[] => {
    const scopes = Array.from(new Set(assessmentsInUnit.map((item) => item.classScope)));
    return scopes.map((scope) => ({
      value: scope,
      label: scope,
    }));
  });

  const activeClassScope = $derived(
    classOptions.some((o) => o.value === selectedClassScope)
      ? selectedClassScope
      : (classOptions[0]?.value ?? "")
  );

  const assessmentsInClass = $derived(
    assessmentsInUnit.filter((item) => item.classScope === activeClassScope)
  );

  const assessmentOptions = $derived<SelectOption[]>(
    assessmentsInClass.map((item) => ({
      value: item.id,
      label: `${item.type} · ${item.weight}%`,
    }))
  );

  function findOpenProposal(assessmentId: string): ProposalItem | undefined {
    return proposals.find((item) => item.status === "open" && item.assessmentId === assessmentId);
  }

  // Sem escolha do docente mostra a avaliação em votação ou, se não houver, a próxima
  const selectedAssessment = $derived(
    assessmentsInClass.find((item) => item.id === selectedAssessmentId) ??
      assessmentsInClass.find((item) => findOpenProposal(item.id)) ??
      assessmentsInClass.find((item) => item.date >= toLocalDateIso(new Date())) ??
      assessmentsInClass[0] ??
      null
  );

  const orderedProposals = $derived(orderProposalsForTeacher(proposals, selectedAssessment));
  const openProposals = $derived(orderedProposals.filter(isProposalPending));
  const concludedProposals = $derived(orderedProposals.filter((item) => !isProposalPending(item)));
  const activeProposalIndex = $derived(
    Math.max(
      0,
      openProposals.findIndex((item) => item.id === selectedProposalId)
    )
  );
  const activeProposal = $derived(openProposals[activeProposalIndex] ?? null);
  const drawerProposal = $derived(proposals.find((item) => item.id === drawerProposalId) ?? null);

  function suggestCandidateFor(assessment: DashboardAssessment | null) {
    if (!assessment) return;
    feedbackMessage = null;
    errorMessage = null;
    const matching = findOpenProposal(assessment.id);
    candidateDate = matching ? matching.proposedDate : shiftDateByWeeks(assessment.date, 2);
    candidateTime = matching?.proposedTime || assessment.time || "10:00";
  }

  // As cargas vêm da API e são pedidas de novo sempre que as avaliações mudam
  $effect(() => {
    void assessments;
    if (selectedAssessment) void refreshClassLoad(selectedAssessment.id);
    const proposalAssessmentId = activeProposal?.assessmentId;
    if (proposalAssessmentId && proposalAssessmentId !== selectedAssessment?.id) {
      void refreshClassLoad(proposalAssessmentId);
    }
  });

  async function refreshClassLoad(assessmentId: string) {
    try {
      loadsByAssessment[assessmentId] = await fetchClassLoad(assessmentId);
    } catch (err) {
      console.error("[docente] Erro ao carregar a carga da turma:", err);
      errorMessage = "Não foi possível carregar a carga da turma.";
    }
  }

  const weekLoads = $derived(
    (selectedAssessment && loadsByAssessment[selectedAssessment.id]) || []
  );
  const totalStudents = $derived(weekLoads[0]?.totalStudents ?? 0);
  const candidateWeek = $derived(getSemesterWeek(candidateDate));
  const comparisonItems = $derived(
    selectedAssessment && weekLoads.length > 0
      ? buildCandidateComparisons(weekLoads, selectedAssessment.date, candidateDate)
      : []
  );

  const distributions = $derived.by(() => {
    if (!selectedAssessment) return [];
    const from = Math.max(1, Math.min(SEMESTER_WEEKS - 7, todayWeek, selectedAssessment.week));
    return weekLoads.slice(from - 1, from + 7);
  });

  const unitAssessments = $derived(sortByDate(assessmentsInClass));

  const proposalEffect = $derived.by(() => {
    const loads = loadsByAssessment[activeProposal?.assessmentId ?? ""];
    if (!activeProposal || !loads) return null;
    return {
      before: loads[activeProposal.currentWeek - 1]?.afterOverloadedCount ?? 0,
      after: loads[activeProposal.proposedWeek - 1]?.afterOverloadedCount ?? 0,
    };
  });

  const pickFields = $derived([
    {
      id: "unit",
      label: "Unidade curricular",
      options: unitOptions,
      main: activeUnitAcronym || "—",
      sub: assessmentsInUnit[0]?.unitName,
    },
    {
      id: "class",
      label: "Turma",
      options: classOptions,
      main: activeClassScope || "—",
      sub: totalStudents > 0 ? String(totalStudents) : undefined,
    },
    {
      id: "assessment",
      label: "Avaliação",
      options: assessmentOptions,
      main: selectedAssessment?.type ?? "—",
      sub: selectedAssessment ? `${selectedAssessment.weight}%` : undefined,
    },
  ]);

  function weekTone(week: number): "calm" | "mid" | "heavy" | "none" {
    if (week === candidateWeek) return "calm";
    const item = distributions.find((d) => d.week === week);
    if (!item || item.totalStudents === 0) return "none";
    const share = item.overloadedCount / item.totalStudents;
    if (share >= 0.5) return "heavy";
    if (share >= 0.25) return "mid";
    return "none";
  }

  function handlePick(id: string, value: string) {
    if (id === "unit") {
      selectedUnitAcronym = value;
      selectedClassScope = "";
      selectedAssessmentId = "";
    } else if (id === "class") {
      selectedClassScope = value;
      selectedAssessmentId = "";
    } else {
      selectedAssessmentId = value;
    }
    suggestCandidateFor(selectedAssessment);
  }

  function stepProposal(delta: -1 | 1) {
    if (openProposals.length <= 1) return;
    const next =
      openProposals[(activeProposalIndex + delta + openProposals.length) % openProposals.length];
    if (next) selectedProposalId = next.id;
  }

  async function refreshAssessments() {
    try {
      assessments = await fetchAssessments();
      lastUpdatedAt = formatClockTime(new Date());
    } catch (err) {
      console.error("[docente] Erro ao sincronizar avaliações:", err);
    }
  }

  async function refreshProposals() {
    try {
      proposals = await fetchProposals();
      lastUpdatedAt = formatClockTime(new Date());
    } catch (err) {
      console.error("[docente] Erro ao sincronizar propostas:", err);
    }
  }

  async function load() {
    isLoading = true;
    loadFailed = false;
    try {
      const [loadedAssessments, loadedProposals] = await Promise.all([
        fetchAssessments(),
        fetchProposals(),
      ]);
      assessments = loadedAssessments;
      proposals = loadedProposals;
      lastUpdatedAt = formatClockTime(new Date());
      suggestCandidateFor(selectedAssessment);
    } catch (err) {
      console.error("[docente] Erro ao carregar dados da API:", err);
      loadFailed = true;
    } finally {
      isLoading = false;
    }
  }

  async function confirmOfficial() {
    if (!selectedAssessment || isSavingOfficial) return;
    isSavingOfficial = true;
    feedbackMessage = null;
    errorMessage = null;
    try {
      const updated = await setAssessmentOfficialApi(selectedAssessment.id, {
        date: candidateDate,
        time: candidateTime || undefined,
      });
      assessments = sortByDate(replaceById(assessments, updated));
      lastUpdatedAt = formatClockTime(new Date());
      feedbackMessage = `Data oficial definida para ${formatLongDayMonth(updated.date)}.`;
    } catch (err) {
      console.error("[docente] Erro ao definir data oficial:", err);
      errorMessage = "Não foi possível definir a data oficial. Tenta novamente.";
    } finally {
      isSavingOfficial = false;
    }
  }

  async function decideProposal(id: string, approved: boolean, note?: string) {
    if (isDecidingProposal) return;
    isDecidingProposal = true;
    feedbackMessage = null;
    errorMessage = null;
    try {
      const updated = await decideProposalApi(id, approved, note);
      proposals = replaceById(proposals, updated);
      if (approved) {
        assessments = await fetchAssessments();
        if (selectedAssessment && updated.assessmentId === selectedAssessment.id) {
          candidateDate = updated.proposedDate;
          candidateTime = updated.proposedTime || candidateTime;
        }
        feedbackMessage = `Proposta aceite e data oficial atualizada para ${formatLongDayMonth(updated.proposedDate)}.`;
      } else {
        feedbackMessage = "Proposta rejeitada pelo docente.";
      }
      lastUpdatedAt = formatClockTime(new Date());
      drawerProposalId = null;
    } catch (err) {
      console.error("[docente] Erro ao decidir proposta:", err);
      errorMessage = "Não foi possível registar a decisão sobre a proposta.";
    } finally {
      isDecidingProposal = false;
    }
  }

  async function addAssessment(assessment: NewAssessment) {
    try {
      const created = await createAssessmentApi(assessment);
      assessments = sortByDate([...assessments, created]);
      selectedUnitAcronym = created.unitAcronym;
      selectedClassScope = created.classScope;
      selectedAssessmentId = created.id;
      lastUpdatedAt = formatClockTime(new Date());
      suggestCandidateFor(created);
    } catch (err) {
      console.error("[docente] Erro ao criar avaliação:", err);
      errorMessage = "Não foi possível criar a avaliação.";
    }
  }

  return {
    get assessments() {
      return assessments;
    },
    get isLoading() {
      return isLoading;
    },
    get loadFailed() {
      return loadFailed;
    },
    get personalWeeks() {
      return personalWeeks;
    },
    get todayWeek() {
      return todayWeek;
    },
    get activeUnitAcronym() {
      return activeUnitAcronym;
    },
    get activeClassScope() {
      return activeClassScope;
    },
    get selectedAssessment() {
      return selectedAssessment;
    },
    get openProposals() {
      return openProposals;
    },
    get concludedProposals() {
      return concludedProposals;
    },
    get activeProposalIndex() {
      return activeProposalIndex;
    },
    get activeProposal() {
      return activeProposal;
    },
    get drawerProposal() {
      return drawerProposal;
    },
    get candidateDate() {
      return candidateDate;
    },
    set candidateDate(v: string) {
      candidateDate = v;
      feedbackMessage = null;
    },
    get candidateTime() {
      return candidateTime;
    },
    set candidateTime(v: string) {
      candidateTime = v;
      feedbackMessage = null;
    },
    get candidateWeek() {
      return candidateWeek;
    },
    get totalStudents() {
      return totalStudents;
    },
    get comparisonItems() {
      return comparisonItems;
    },
    get distributions() {
      return distributions;
    },
    get unitAssessments() {
      return unitAssessments;
    },
    get proposalEffect() {
      return proposalEffect;
    },
    get pickFields() {
      return pickFields;
    },
    get isSavingOfficial() {
      return isSavingOfficial;
    },
    get isDecidingProposal() {
      return isDecidingProposal;
    },
    get feedbackMessage() {
      return feedbackMessage;
    },
    get errorMessage() {
      return errorMessage;
    },
    get lastUpdatedAt() {
      return lastUpdatedAt;
    },
    openDrawer(id: string) {
      drawerProposalId = id;
    },
    closeDrawer() {
      drawerProposalId = null;
    },
    applyVotes(update: ProposalVotesUpdate) {
      proposals = applyVotesUpdate(proposals, update);
    },
    weekTone,
    handlePick,
    stepProposal,
    load,
    refreshAssessments,
    refreshProposals,
    confirmOfficial,
    decideProposal,
    addAssessment,
  };
}
