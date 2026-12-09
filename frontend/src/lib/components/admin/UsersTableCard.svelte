<script lang="ts">
  import { type ManagedUser, ROLE_OPTIONS } from "$lib/admin/users";
  import type { UserRole } from "$lib/auth/roles";
  import ActionIconButton from "$lib/components/admin/ActionIconButton.svelte";
  import AdminTableShell from "$lib/components/admin/AdminTableShell.svelte";
  import Avatar from "$lib/components/ui/Avatar.svelte";

  interface Props {
    users: ManagedUser[];
    currentUserId: string | null;
    busyUserId: string | null;
    searchQuery: string;
    roleFilter: string;
    statusFilter: string;
    pageSize?: number;
    onEdit: (user: ManagedUser) => void;
    onChangeRole: (userId: string, role: UserRole) => void;
    onToggleBan: (userId: string, shouldBan: boolean) => void;
    onRemove: (userId: string) => void;
  }

  let {
    users,
    currentUserId,
    busyUserId,
    searchQuery = $bindable(""),
    roleFilter = $bindable("all"),
    statusFilter = $bindable("all"),
    pageSize = 8,
    onEdit,
    onChangeRole,
    onToggleBan,
    onRemove,
  }: Props = $props();

  let confirmingRemoveId = $state<string | null>(null);
  let currentPage = $state(1);

  const totalPages = $derived(Math.max(1, Math.ceil(users.length / pageSize)));

  $effect(() => {
    void searchQuery;
    void roleFilter;
    void statusFilter;
    currentPage = 1;
  });

  $effect(() => {
    if (currentPage > totalPages) currentPage = totalPages;
  });

  const pagedUsers = $derived(users.slice((currentPage - 1) * pageSize, currentPage * pageSize));
</script>

<AdminTableShell
  ariaLabel="Lista de utilizadores"
  searchId="users-search"
  searchAriaLabel="Pesquisar utilizadores"
  searchPlaceholder="Pesquisar por nome ou email..."
  bind:searchQuery
  totalItems={users.length}
  {pageSize}
  {currentPage}
  isEmpty={pagedUsers.length === 0}
  emptyTitle="Sem utilizadores encontrados"
  emptyCopy="Ajusta os filtros de pesquisa ou cria uma nova conta institucional."
  onPageChange={(page) => {
    currentPage = page;
  }}
>
  {#snippet filters()}
    <select id="users-role-filter" aria-label="Filtrar por papel" bind:value={roleFilter}>
      <option value="all">Todos os papéis</option>
      {#each ROLE_OPTIONS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </select>

    <select id="users-status-filter" aria-label="Filtrar por estado" bind:value={statusFilter}>
      <option value="all">Todos os estados</option>
      <option value="active">Ativos</option>
      <option value="banned">Suspensos</option>
    </select>
  {/snippet}

  <table>
    <thead>
      <tr>
        <th>Utilizador</th>
        <th>Papel</th>
        <th>Estado</th>
        <th class="col-actions">Ações</th>
      </tr>
    </thead>
    <tbody>
      {#each pagedUsers as user (user.id)}
        {@const isSelf = currentUserId !== null && user.id === currentUserId}
        {@const isBusy = busyUserId === user.id}
        <tr>
          <td>
            <div class="identity">
              <span class="avatar" aria-hidden="true"
                ><Avatar name={user.name} image={user.image} /></span
              >
              <div class="identity-copy">
                <div class="name-line">
                  <strong class="user-name">{user.name}</strong>
                  {#if isSelf}
                    <span class="self-tag">Tu</span>
                  {/if}
                </div>
                <span class="user-email">{user.email}</span>
              </div>
            </div>
          </td>

          <td>
            <select
              aria-label={`Papel de ${user.name}`}
              class="inline-select"
              value={user.role}
              disabled={isSelf || isBusy}
              onchange={(event) => {
                const nextRole = (event.currentTarget as HTMLSelectElement).value as UserRole;
                onChangeRole(user.id, nextRole);
              }}
            >
              {#each ROLE_OPTIONS as option (option.value)}
                <option value={option.value}>{option.label}</option>
              {/each}
            </select>
          </td>

          <td>
            <span class="status-badge" class:is-banned={user.banned}>
              <span class="status-dot" aria-hidden="true"></span>
              <span>{user.banned ? "Suspenso" : "Ativo"}</span>
            </span>
          </td>

          <td class="col-actions">
            <div class="actions-cell">
              {#if confirmingRemoveId === user.id}
                <ActionIconButton
                  icon="confirm"
                  tone="danger"
                  title="Confirmar remoção"
                  ariaLabel={`Confirmar remoção de ${user.name}`}
                  disabled={isBusy}
                  onclick={() => {
                    confirmingRemoveId = null;
                    onRemove(user.id);
                  }}
                />
                <ActionIconButton
                  icon="cancel"
                  tone="muted"
                  title="Cancelar"
                  ariaLabel="Cancelar remoção"
                  disabled={isBusy}
                  onclick={() => {
                    confirmingRemoveId = null;
                  }}
                />
              {:else}
                <ActionIconButton
                  icon="edit"
                  tone="blue"
                  title="Editar utilizador"
                  ariaLabel={`Editar ${user.name}`}
                  disabled={isBusy}
                  onclick={() => onEdit(user)}
                />
                {#if !isSelf}
                  <ActionIconButton
                    icon={user.banned ? "check-circle" : "ban"}
                    tone={user.banned ? "green" : "amber"}
                    title={user.banned ? "Reativar conta" : "Suspender conta"}
                    ariaLabel={user.banned ? `Reativar ${user.name}` : `Suspender ${user.name}`}
                    disabled={isBusy}
                    onclick={() => onToggleBan(user.id, !user.banned)}
                  />
                  <ActionIconButton
                    icon="trash"
                    tone="danger"
                    title="Remover utilizador"
                    ariaLabel={`Remover ${user.name}`}
                    disabled={isBusy}
                    onclick={() => {
                      confirmingRemoveId = user.id;
                    }}
                  />
                {/if}
              {/if}
            </div>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</AdminTableShell>

<style>
  .col-actions {
    text-align: right;
    width: 7.5rem;
    white-space: nowrap;
  }

  .identity {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-width: 12rem;
  }

  .avatar {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-bg-subtle);
    color: var(--color-text);
    font-size: 0.7rem;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .identity-copy {
    display: flex;
    flex-direction: column;
    gap: 0.05rem;
    min-width: 0;
  }

  .name-line {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .user-name {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    white-space: nowrap;
  }

  .self-tag {
    padding: 0.08rem 0.4rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary-soft);
    color: var(--color-primary-text);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .user-email {
    font-size: 0.72rem;
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .inline-select {
    height: 1.9rem;
    padding: 0 0.55rem;
    border-radius: var(--radius-sm);
    border: 1px solid transparent;
    background-color: transparent;
    color: var(--color-text);
    font-size: var(--text-xs);
    font-weight: 600;
    outline: none;
    cursor: pointer;
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .inline-select:hover:not(:disabled),
  .inline-select:focus:not(:disabled) {
    background-color: var(--color-surface);
    border-color: var(--color-border);
  }

  .inline-select:disabled {
    color: var(--color-text-muted);
    cursor: default;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-tint-green-text);
    white-space: nowrap;
  }

  .status-dot {
    width: 0.42rem;
    height: 0.42rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-success);
    flex-shrink: 0;
  }

  .status-badge.is-banned {
    color: var(--color-danger);
  }

  .status-badge.is-banned .status-dot {
    background-color: var(--color-danger);
  }

  .actions-cell {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.2rem;
  }
</style>
