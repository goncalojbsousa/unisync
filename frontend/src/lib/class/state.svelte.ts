import { page } from "$app/state";
import { userHasRole } from "$lib/auth/roles";
import {
  type ClassOverview,
  type ClassOverviewFilter,
  fetchClassOverview,
} from "$lib/class/service";
import {
  buildSemesterWeeks,
  type DashboardAssessment,
  type NewAssessment,
  sortByDate,
} from "$lib/dashboard/data";
import {
  confirmAssessmentApi,
  contestAssessmentApi,
  createAssessmentApi,
  fetchAssessments,
} from "$lib/dashboard/service";
import {
  addElectionCandidateApi,
  type CreateElectionPayload,
  closeElectionApi,
  createElectionApi,
  type ElectionItem,
  fetchElections,
  voteElectionApi,
} from "$lib/elections/service";
import type { ProposalItem } from "$lib/proposals/data";
import { applyVotesUpdate } from "$lib/proposals/live";
import { fetchProposals } from "$lib/proposals/service";
import {
  subscribeAssessmentChanges,
  subscribeProposalChanges,
  subscribeRealtimeEvents,
} from "$lib/realtime/socket";
import { replaceById } from "$lib/utils/collections";

export function createClassPageState() {
  let overview = $state<ClassOverview | null>(null);
  let elections = $state<ElectionItem[]>([]);
  let assessments = $state<DashboardAssessment[]>([]);
  let proposals = $state<ProposalItem[]>([]);
  let loadState = $state<"loading" | "ready" | "error">("loading");
  let actionError = $state<string | null>(null);

  let isVoting = $state(false);
  let isNominating = $state(false);
  let isClosingElection = $state(false);
  let isCreateElectionOpen = $state(false);
  let isCreatingElection = $state(false);
  let createElectionError = $state<string | null>(null);

  let activeAssessmentId = $state<string | null>(null);
  let selectedMemberId = $state<string | null>(null);
  let selectedCourseCode = $state("");
  let selectedYear = $state("");
  let selectedClassName = $state("");

  const personalWeeks = $derived(buildSemesterWeeks(assessments));
  const totalPending = $derived(
    overview ? overview.units.reduce((sum, unit) => sum + unit.pendingCount, 0) : 0
  );
  const openProposals = $derived(proposals.filter((item) => item.status === "open"));
  const activeAssessment = $derived(
    assessments.find((item) => item.id === activeAssessmentId) ?? null
  );
  const selectedMember = $derived(
    overview?.members.find((item) => item.id === selectedMemberId) ?? null
  );
  const availableCourses = $derived(overview?.availableCourses ?? []);
  const activeCourseOption = $derived(
    availableCourses.find((item) => item.code === selectedCourseCode) ?? availableCourses[0] ?? null
  );

  const activeElection = $derived.by(() => {
    const matching = elections.filter(
      (item) =>
        item.courseCode === overview?.courseCode && item.curricularYear === overview.curricularYear
    );
    // docentes e admin também gerem eleições de outros cursos; os alunos só veem a sua
    const canManage = userHasRole(page.data.user, "admin", "teacher");
    const pool = matching.length > 0 || !canManage ? matching : elections;
    return pool.find((item) => item.status === "open") ?? pool[0] ?? null;
  });

  function getCurrentFilter(): ClassOverviewFilter {
    return {
      courseCode: selectedCourseCode || undefined,
      curricularYear: selectedYear ? Number(selectedYear) : undefined,
      className: selectedClassName || undefined,
    };
  }

  function replaceElection(updated: ElectionItem) {
    elections = replaceById(elections, updated);
  }

  async function refreshOverview() {
    try {
      overview = await fetchClassOverview(getCurrentFilter());
    } catch (err) {
      console.error("[turma] Erro ao sincronizar turma:", err);
    }
  }

  async function refreshAssessmentsAndOverview() {
    try {
      const [loadedOverview, loadedAssessments] = await Promise.all([
        fetchClassOverview(getCurrentFilter()),
        fetchAssessments(),
      ]);
      overview = loadedOverview;
      assessments = loadedAssessments;
    } catch (err) {
      console.error("[turma] Erro ao sincronizar avaliações:", err);
    }
  }

  async function refreshElections() {
    try {
      elections = await fetchElections();
    } catch (err) {
      console.error("[turma] Erro ao sincronizar eleições:", err);
    }
  }

  async function refreshProposals() {
    try {
      proposals = await fetchProposals();
    } catch (err) {
      console.error("[turma] Erro ao sincronizar propostas:", err);
    }
  }

  function subscribeRealtime(): () => void {
    const unsubAssessments = subscribeAssessmentChanges(() => {
      void refreshAssessmentsAndOverview();
    });
    const unsubElections = subscribeRealtimeEvents({
      "election:created": () => void refreshElections(),
      "election:updated": () => void refreshElections(),
      "election:closed": () => {
        void refreshElections();
        void refreshOverview();
      },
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
      unsubElections();
      unsubProposals();
    };
  }

  async function load() {
    loadState = "loading";
    try {
      const [loadedOverview, loadedElections, loadedAssessments, loadedProposals] =
        await Promise.all([
          fetchClassOverview(),
          fetchElections(),
          fetchAssessments(),
          fetchProposals(),
        ]);
      overview = loadedOverview;
      selectedCourseCode = loadedOverview.courseCode;
      selectedYear = String(loadedOverview.curricularYear);
      selectedClassName = loadedOverview.baseClass;
      elections = loadedElections;
      assessments = loadedAssessments;
      proposals = loadedProposals;
      loadState = "ready";
    } catch (err) {
      console.error("[turma] Erro ao carregar dados:", err);
      loadState = "error";
    }
  }

  function buildClassPickerFields(isAdmin: boolean) {
    if (!isAdmin || availableCourses.length === 0) return [];
    const years = activeCourseOption?.years ?? [1, 2, 3];
    const classes = activeCourseOption?.classes ?? ["Turma A", "Turma B", "Turma C"];
    return [
      {
        id: "course",
        label: "Curso",
        main: activeCourseOption?.code ?? selectedCourseCode,
        sub: activeCourseOption?.name,
        options: availableCourses.map((item) => ({
          value: item.code,
          label: `${item.code} · ${item.name}`,
        })),
      },
      {
        id: "year",
        label: "Ano",
        main: `${selectedYear || "1"}.º ano`,
        options: years.map((year) => ({ value: String(year), label: `${year}.º ano` })),
      },
      {
        id: "class",
        label: "Turma",
        main: selectedClassName || "Turma A",
        options: classes.map((name) => ({ value: name, label: name })),
      },
    ];
  }

  async function pickClass(id: string, value: string) {
    if (id === "course") {
      selectedCourseCode = value;
      const nextCourse = availableCourses.find((item) => item.code === value);
      if (nextCourse && !nextCourse.years.includes(Number(selectedYear))) {
        selectedYear = String(nextCourse.years[0] ?? 1);
      }
      if (nextCourse && !nextCourse.classes.includes(selectedClassName)) {
        selectedClassName = nextCourse.classes[0] ?? "Turma A";
      }
    } else if (id === "year") {
      selectedYear = value;
    } else {
      selectedClassName = value;
    }

    selectedMemberId = null;
    actionError = null;
    try {
      overview = await fetchClassOverview(getCurrentFilter());
    } catch (err) {
      console.error("[turma] Erro ao mudar de turma:", err);
      actionError = "Não foi possível carregar os dados da turma selecionada.";
    }
  }

  async function voteInElection(candidateUserId: string) {
    if (!activeElection) return;
    isVoting = true;
    actionError = null;
    try {
      replaceElection(await voteElectionApi(activeElection.id, candidateUserId));
    } catch (err) {
      actionError = err instanceof Error ? err.message : "Não foi possível registar o voto.";
    } finally {
      isVoting = false;
    }
  }

  async function nominateCandidate(pitch: string, studentNumber: string) {
    if (!activeElection) return;
    isNominating = true;
    actionError = null;
    try {
      replaceElection(await addElectionCandidateApi(activeElection.id, { studentNumber, pitch }));
    } catch (err) {
      actionError = err instanceof Error ? err.message : "Não foi possível registar a candidatura.";
    } finally {
      isNominating = false;
    }
  }

  async function closeElection() {
    if (!activeElection) return;
    isClosingElection = true;
    actionError = null;
    try {
      replaceElection(await closeElectionApi(activeElection.id));
      overview = await fetchClassOverview(getCurrentFilter());
    } catch (err) {
      actionError = err instanceof Error ? err.message : "Não foi possível encerrar a eleição.";
    } finally {
      isClosingElection = false;
    }
  }

  async function createElection(payload: CreateElectionPayload) {
    isCreatingElection = true;
    createElectionError = null;
    try {
      const created = await createElectionApi(payload);
      elections = [created, ...elections];
      isCreateElectionOpen = false;
    } catch (err) {
      createElectionError =
        err instanceof Error ? err.message : "Não foi possível abrir a eleição.";
    } finally {
      isCreatingElection = false;
    }
  }

  function selectPendingUnit(unitAcronym: string) {
    const target = assessments.find(
      (item) => item.unitAcronym === unitAcronym && item.status === "pending"
    );
    if (target) activeAssessmentId = target.id;
  }

  /** Aplica a resposta da API à lista e atualiza os totais da turma. */
  async function applyAssessmentUpdate(updated: DashboardAssessment) {
    assessments = replaceById(assessments, updated);
    overview = await fetchClassOverview(getCurrentFilter());
  }

  async function confirmAssessment(id: string) {
    actionError = null;
    try {
      await applyAssessmentUpdate(await confirmAssessmentApi(id));
    } catch (err) {
      console.error("[turma] Erro ao confirmar avaliação:", err);
      actionError = "Não foi possível confirmar a data desta avaliação.";
    }
  }

  async function contestAssessment(id: string) {
    actionError = null;
    try {
      await applyAssessmentUpdate(await contestAssessmentApi(id));
    } catch (err) {
      console.error("[turma] Erro ao contestar avaliação:", err);
      actionError = "Não foi possível contestar a data desta avaliação.";
    }
  }

  async function addAssessment(assessment: NewAssessment) {
    actionError = null;
    try {
      const created = await createAssessmentApi(assessment);
      assessments = sortByDate([...assessments, created]);
      overview = await fetchClassOverview(getCurrentFilter());
    } catch (err) {
      console.error("[turma] Erro ao criar avaliação:", err);
      actionError = "Não foi possível adicionar a avaliação. Tenta novamente.";
    }
  }

  return {
    get overview() {
      return overview;
    },
    get assessments() {
      return assessments;
    },
    get loadState() {
      return loadState;
    },
    get actionError() {
      return actionError;
    },
    set actionError(value: string | null) {
      actionError = value;
    },
    get isVoting() {
      return isVoting;
    },
    get isNominating() {
      return isNominating;
    },
    get isClosingElection() {
      return isClosingElection;
    },
    get isCreateElectionOpen() {
      return isCreateElectionOpen;
    },
    set isCreateElectionOpen(value: boolean) {
      isCreateElectionOpen = value;
    },
    get isCreatingElection() {
      return isCreatingElection;
    },
    get createElectionError() {
      return createElectionError;
    },
    get personalWeeks() {
      return personalWeeks;
    },
    get totalPending() {
      return totalPending;
    },
    get openProposals() {
      return openProposals;
    },
    get activeElection() {
      return activeElection;
    },
    get activeAssessment() {
      return activeAssessment;
    },
    get selectedMember() {
      return selectedMember;
    },
    get selectedCourseCode() {
      return selectedCourseCode;
    },
    get selectedYear() {
      return selectedYear;
    },
    get selectedClassName() {
      return selectedClassName;
    },
    openMember(memberId: string) {
      selectedMemberId = memberId;
    },
    closeMember() {
      selectedMemberId = null;
    },
    closeAssessment() {
      activeAssessmentId = null;
    },
    openCreateElection() {
      createElectionError = null;
      isCreateElectionOpen = true;
    },
    subscribeRealtime,
    load,
    buildClassPickerFields,
    pickClass,
    voteInElection,
    nominateCandidate,
    closeElection,
    createElection,
    selectPendingUnit,
    confirmAssessment,
    contestAssessment,
    addAssessment,
  };
}
