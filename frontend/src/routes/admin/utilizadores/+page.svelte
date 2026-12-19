<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import {
    createManagedUser,
    listManagedUsers,
    type ManagedUser,
    removeManagedUser,
    toggleManagedUserBan,
    type UpdateManagedUserInput,
    updateManagedUser,
    updateManagedUserRole,
  } from "$lib/admin/users";
  import type { UserRole } from "$lib/auth/roles";
  import type { AdminKpiItem } from "$lib/components/admin/AdminKpiGrid.svelte";
  import AdminPage from "$lib/components/admin/AdminPage.svelte";
  import CreateUserModal from "$lib/components/admin/CreateUserModal.svelte";
  import EditUserModal from "$lib/components/admin/EditUserModal.svelte";
  import UsersTableCard from "$lib/components/admin/UsersTableCard.svelte";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import {
    buildSemesterWeeks,
    type DashboardAssessment,
    type NewAssessment,
    sortByDate,
  } from "$lib/dashboard/data";
  import { createAssessmentApi, fetchAssessments } from "$lib/dashboard/service";
  import { buildTimelineTracks } from "$lib/dashboard/timeline";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";
  import { subscribeAssessmentChanges, subscribeRealtimeEvents } from "$lib/realtime/socket";
  import { normalizeSearchText } from "$lib/utils/text";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let users = $state<ManagedUser[]>([]);
  let assessments = $state<DashboardAssessment[]>([]);
  let isLoading = $state(true);

  let searchQuery = $state("");
  let roleFilter = $state("all");
  let statusFilter = $state("all");

  let busyUserId = $state<string | null>(null);
  let editingUserId = $state<string | null>(null);
  let isSavingEdit = $state(false);
  let editError = $state<string | null>(null);
  let isCreateOpen = $state(false);
  let isCreating = $state(false);
  let createError = $state<string | null>(null);
  let feedbackMessage = $state<string | null>(null);
  let errorMessage = $state<string | null>(null);
  let isAddAssessmentOpen = $state(false);

  onMount(() => {
    const unsubAssessments = subscribeAssessmentChanges(() => {
      void fetchAssessments()
        .then((loaded) => {
          assessments = loaded;
        })
        .catch((err) => console.error("[admin/utilizadores] Erro ao sincronizar avaliações:", err));
    });
    const unsubElections = subscribeRealtimeEvents({
      "election:closed": () => {
        void listManagedUsers()
          .then((loaded) => {
            users = loaded;
          })
          .catch((err) =>
            console.error("[admin/utilizadores] Erro ao sincronizar utilizadores:", err)
          );
      },
    });
    return () => {
      unsubAssessments();
      unsubElections();
    };
  });

  onMount(async () => {
    profile = loadOnboardingState();

    try {
      const [loadedUsers, loadedAssessments] = await Promise.all([
        listManagedUsers(),
        fetchAssessments(),
      ]);
      users = loadedUsers;
      assessments = loadedAssessments;
    } catch (err) {
      console.error("[admin/utilizadores] Erro ao carregar dados:", err);
      errorMessage = "Não foi possível carregar a lista de utilizadores.";
    } finally {
      isLoading = false;
    }
  });

  const currentUserId = $derived(page.data.user?.id ?? null);
  const adminName = $derived(page.data.user?.name.trim() || profile.userName || "Admin");
  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const unitsCount = $derived(buildTimelineTracks(profile.units, assessments).length);
  const personalWeeks = $derived(buildSemesterWeeks(assessments));

  const filteredUsers = $derived.by(() => {
    const query = normalizeSearchText(searchQuery.trim());
    return users.filter((user) => {
      if (roleFilter !== "all" && user.role !== roleFilter) return false;
      if (statusFilter === "active" && user.banned) return false;
      if (statusFilter === "banned" && !user.banned) return false;
      if (!query) return true;
      return (
        normalizeSearchText(user.name).includes(query) ||
        normalizeSearchText(user.email).includes(query)
      );
    });
  });

  const editingUser = $derived(users.find((item) => item.id === editingUserId) ?? null);

  const kpiItems = $derived.by((): AdminKpiItem[] => {
    const studentsAndDelegates = users.filter(
      (u) => u.role === "student" || u.role === "delegate"
    ).length;
    const teachers = users.filter((u) => u.role === "teacher").length;
    const banned = users.filter((u) => u.banned).length;

    return [
      { label: "Total de contas", value: users.length, helper: "Contas @ipvc.pt registadas" },
      {
        label: "Estudantes",
        value: studentsAndDelegates,
        helper: "Inclui alunos e delegados",
        tone: "success",
      },
      { label: "Docentes", value: teachers, helper: "Acesso à vista docente", tone: "warning" },
      {
        label: "Suspensas",
        value: banned,
        helper: banned === 0 ? "Todas as contas ativas" : "Acesso temporariamente bloqueado",
        tone: banned > 0 ? "danger" : "default",
      },
    ];
  });

  async function handleCreateUser(input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }) {
    isCreating = true;
    createError = null;
    feedbackMessage = null;
    try {
      const created = await createManagedUser(input);
      users = [created, ...users];
      isCreateOpen = false;
      feedbackMessage = `Conta criada para ${created.email}.`;
    } catch (err) {
      createError = err instanceof Error ? err.message : "Erro ao criar utilizador.";
    } finally {
      isCreating = false;
    }
  }

  async function handleSaveUser(userId: string, input: UpdateManagedUserInput) {
    isSavingEdit = true;
    editError = null;
    feedbackMessage = null;
    try {
      const updated = await updateManagedUser(userId, input);
      users = users.map((item) => (item.id === userId ? { ...item, ...updated } : item));
      editingUserId = null;
      feedbackMessage = `Dados de ${updated.name} atualizados.`;
    } catch (err) {
      editError = err instanceof Error ? err.message : "Erro ao atualizar utilizador.";
    } finally {
      isSavingEdit = false;
    }
  }

  async function handleChangeRole(userId: string, role: UserRole) {
    busyUserId = userId;
    feedbackMessage = null;
    errorMessage = null;
    try {
      await updateManagedUserRole(userId, role);
      users = users.map((u) => (u.id === userId ? { ...u, role } : u));
      feedbackMessage = "Papel do utilizador atualizado.";
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : "Erro ao atualizar papel.";
    } finally {
      busyUserId = null;
    }
  }

  async function handleToggleBan(userId: string, shouldBan: boolean) {
    busyUserId = userId;
    feedbackMessage = null;
    errorMessage = null;
    try {
      await toggleManagedUserBan(userId, shouldBan);
      users = users.map((u) => (u.id === userId ? { ...u, banned: shouldBan } : u));
      feedbackMessage = shouldBan ? "Conta suspensa com sucesso." : "Conta reativada com sucesso.";
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : "Erro ao alterar estado da conta.";
    } finally {
      busyUserId = null;
    }
  }

  async function handleRemoveUser(userId: string) {
    busyUserId = userId;
    feedbackMessage = null;
    errorMessage = null;
    try {
      await removeManagedUser(userId);
      users = users.filter((u) => u.id !== userId);
      feedbackMessage = "Utilizador removido da plataforma.";
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : "Erro ao remover utilizador.";
    } finally {
      busyUserId = null;
    }
  }

  async function handleAddAssessment(assessment: NewAssessment) {
    errorMessage = null;
    try {
      const created = await createAssessmentApi(assessment);
      assessments = sortByDate([...assessments, created]);
    } catch (err) {
      console.error("[admin/utilizadores] Erro ao criar avaliação:", err);
      errorMessage = "Não foi possível adicionar a avaliação. Tenta novamente.";
    }
  }
</script>

<svelte:head>
  <title>Gestão de utilizadores · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={adminName}
  userRoleLabel="Admin · UNIPVC"
  {unitsCount}
  assessmentsCount={assessments.length}
  secondaryAction={{
    label: "Novo utilizador",
    icon: "user-plus",
    onclick: () => {
      createError = null;
      isCreateOpen = true;
    },
  }}
  onAddAssessment={() => {
    isAddAssessmentOpen = true;
  }}
>
  <AdminPage
    eyebrow="ADMINISTRAÇÃO · CONTAS INSTITUCIONAIS"
    title="Gestão de utilizadores"
    subtitle="Gere contas @ipvc.pt, atribui papéis e controla o estado de acesso à plataforma."
    {kpiItems}
    kpiLabel="Resumo de utilizadores"
    {feedbackMessage}
    {errorMessage}
    {isLoading}
    loadingLabel="A carregar utilizadores..."
  >
    <UsersTableCard
      users={filteredUsers}
      {currentUserId}
      {busyUserId}
      bind:searchQuery
      bind:roleFilter
      bind:statusFilter
      onEdit={(user) => {
        editError = null;
        editingUserId = user.id;
      }}
      onChangeRole={handleChangeRole}
      onToggleBan={handleToggleBan}
      onRemove={handleRemoveUser}
    />
  </AdminPage>
</AppShell>

<CreateUserModal
  open={isCreateOpen}
  saving={isCreating}
  errorMessage={createError}
  onClose={() => {
    isCreateOpen = false;
  }}
  onCreate={handleCreateUser}
/>

<EditUserModal
  user={editingUser}
  isSelf={editingUser !== null && editingUser.id === currentUserId}
  saving={isSavingEdit}
  errorMessage={editError}
  onClose={() => {
    editingUserId = null;
  }}
  onSave={handleSaveUser}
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
