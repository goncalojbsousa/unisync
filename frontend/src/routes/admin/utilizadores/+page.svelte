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
  import AdminKpiGrid, { type AdminKpiItem } from "$lib/components/admin/AdminKpiGrid.svelte";
  import CreateUserModal from "$lib/components/admin/CreateUserModal.svelte";
  import EditUserModal from "$lib/components/admin/EditUserModal.svelte";
  import UsersTableCard from "$lib/components/admin/UsersTableCard.svelte";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import { buildSemesterWeeks, type DashboardAssessment } from "$lib/dashboard/data";
  import { createAssessmentApi, fetchAssessments } from "$lib/dashboard/service";
  import { buildTimelineTracks } from "$lib/dashboard/timeline";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";
  import { subscribeAssessmentChanges, subscribeElectionChanges } from "$lib/realtime/socket";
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
    const unsubElections = subscribeElectionChanges({
      onClosed: () => {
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

  const currentUserId = $derived((page.data.user as { id?: string } | null)?.id ?? null);
  const adminName = $derived(
    (page.data.user as { name?: string } | null)?.name?.trim() || profile.userName || "Admin"
  );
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

  const editingUser = $derived(
    editingUserId ? (users.find((item) => item.id === editingUserId) ?? null) : null
  );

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

  async function handleAddAssessment(assessment: DashboardAssessment) {
    try {
      const created = await createAssessmentApi(assessment);
      assessments = [...assessments, created].sort((a, b) => a.date.localeCompare(b.date));
    } catch (err) {
      console.error("[admin/utilizadores] Erro ao criar avaliação:", err);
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
  <div class="admin-page">
    <header class="hero">
      <p class="eyebrow">ADMINISTRAÇÃO · CONTAS INSTITUCIONAIS</p>
      <h1 class="heading">Gestão de utilizadores</h1>
      <p class="subtitle">
        Gere contas @ipvc.pt, atribui papéis e controla o estado de acesso à plataforma.
      </p>
    </header>

    <AdminKpiGrid items={kpiItems} ariaLabel="Resumo de utilizadores" />

    {#if feedbackMessage}
      <p class="banner is-success" role="status">{feedbackMessage}</p>
    {:else if errorMessage}
      <p class="banner is-error" role="alert">{errorMessage}</p>
    {/if}

    {#if isLoading}
      <section class="loading-card">
        <p class="loading-copy">A carregar utilizadores...</p>
      </section>
    {:else}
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
    {/if}
  </div>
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
  isSelf={editingUser !== null && currentUserId !== null && editingUser.id === currentUserId}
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

<style>
  .admin-page {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .hero {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .eyebrow {
    margin: 0;
    font-size: var(--text-eyebrow);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .heading {
    margin: 0;
    font-size: var(--text-page-title);
    font-weight: 800;
    letter-spacing: -0.025em;
    color: var(--color-text);
    line-height: 1.15;
  }

  .subtitle {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .banner {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    font-size: var(--text-xs);
    font-weight: 600;
  }

  .banner.is-success {
    background-color: var(--color-tint-green-bg);
    color: var(--color-tint-green-text);
    border: 1px solid var(--color-border);
  }

  .banner.is-error {
    background-color: var(--color-danger-bg);
    color: var(--color-danger);
    border: 1px solid var(--color-danger-border);
  }

  .loading-card {
    background-color: var(--color-surface);
    border: 0;
    border-top: 1px solid var(--color-rule);
    border-radius: 0;
    padding: var(--space-5) 0 0;
  }

  .loading-copy {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }
</style>
