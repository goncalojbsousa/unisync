<script lang="ts">
  import ActionIconButton from "$lib/components/admin/ActionIconButton.svelte";
  import AdminTableShell from "$lib/components/admin/AdminTableShell.svelte";
  import type { SelectOption } from "$lib/components/ui/SelectInput.svelte";
  import type { DashboardAssessment } from "$lib/dashboard/data";

  interface Props {
    assessments: DashboardAssessment[];
    busyId: string | null;
    searchQuery: string;
    unitFilter: string;
    statusFilter: string;
    unitOptions: SelectOption[];
    pageSize?: number;
    onMarkOfficial: (assessment: DashboardAssessment) => void;
    onEdit: (assessment: DashboardAssessment) => void;
    onDelete: (id: string) => void;
  }

  let {
    assessments,
    busyId,
    searchQuery = $bindable(""),
    unitFilter = $bindable("all"),
    statusFilter = $bindable("all"),
    unitOptions,
    pageSize = 8,
    onMarkOfficial,
    onEdit,
    onDelete,
  }: Props = $props();

  let confirmingDeleteId = $state<string | null>(null);
  let currentPage = $state(1);

  const totalPages = $derived(Math.max(1, Math.ceil(assessments.length / pageSize)));

  $effect(() => {
    void searchQuery;
    void unitFilter;
    void statusFilter;
    currentPage = 1;
  });

  $effect(() => {
    if (currentPage > totalPages) currentPage = totalPages;
  });

  const pagedAssessments = $derived(
    assessments.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  );
</script>

<AdminTableShell
  ariaLabel="Lista de avaliações"
  searchId="assessments-search"
  searchAriaLabel="Pesquisar avaliações"
  searchPlaceholder="Pesquisar UC, título ou tipo..."
  bind:searchQuery
  totalItems={assessments.length}
  {pageSize}
  {currentPage}
  isEmpty={pagedAssessments.length === 0}
  emptyTitle="Sem avaliações encontradas"
  emptyCopy="Ajusta os filtros de pesquisa ou regista uma nova avaliação."
  onPageChange={(page) => {
    currentPage = page;
  }}
>
  {#snippet filters()}
    <select
      id="assessments-unit-filter"
      aria-label="Filtrar por unidade curricular"
      bind:value={unitFilter}
    >
      {#each unitOptions as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </select>

    <select
      id="assessments-status-filter"
      aria-label="Filtrar por estado"
      bind:value={statusFilter}
    >
      <option value="all">Todos os estados</option>
      <option value="official">Oficiais</option>
      <option value="confirmed">Confirmadas</option>
      <option value="pending">Por confirmar</option>
      <option value="contested">Contestadas</option>
    </select>
  {/snippet}

  <table>
    <thead>
      <tr>
        <th>Data</th>
        <th>Avaliação</th>
        <th>Peso</th>
        <th>Estado</th>
        <th class="col-actions">Ações</th>
      </tr>
    </thead>
    <tbody>
      {#each pagedAssessments as item (item.id)}
        {@const isBusy = busyId === item.id}
        <tr>
          <td>
            <div class="date-cell">
              <div class="date-box" aria-hidden="true">
                <span class="date-day">{item.day}</span>
                <span class="date-month">{item.month}</span>
              </div>
              <div class="date-meta">
                <strong class="week-label">Sem. {item.week}</strong>
                <span class="time-label">{item.time || "Sem hora"}</span>
              </div>
            </div>
          </td>

          <td>
            <div class="info-cell">
              <div class="title-line">
                <span class="uc-badge">{item.unitAcronym}</span>
                <strong class="assessment-title">{item.title}</strong>
              </div>
              <span class="assessment-sub">{item.unitName} · {item.classScope}</span>
            </div>
          </td>

          <td>
            <span class="weight-label">{item.weight}%</span>
          </td>

          <td>
            <span class="status-badge status-{item.status}">
              <span class="status-dot" aria-hidden="true"></span>
              <span>{item.statusLabel}</span>
            </span>
          </td>

          <td class="col-actions">
            <div class="actions-cell">
              {#if confirmingDeleteId === item.id}
                <ActionIconButton
                  icon="confirm"
                  tone="danger"
                  title="Confirmar remoção"
                  ariaLabel={`Confirmar remoção de ${item.title}`}
                  disabled={isBusy}
                  onclick={() => {
                    confirmingDeleteId = null;
                    onDelete(item.id);
                  }}
                />
                <ActionIconButton
                  icon="cancel"
                  tone="muted"
                  title="Cancelar"
                  ariaLabel="Cancelar remoção"
                  disabled={isBusy}
                  onclick={() => {
                    confirmingDeleteId = null;
                  }}
                />
              {:else}
                {#if item.status !== "official"}
                  <ActionIconButton
                    icon="check-circle"
                    tone="green"
                    title="Marcar como oficial"
                    ariaLabel={`Marcar ${item.title} como oficial`}
                    disabled={isBusy}
                    onclick={() => onMarkOfficial(item)}
                  />
                {/if}
                <ActionIconButton
                  icon="edit"
                  tone="blue"
                  title="Editar avaliação"
                  ariaLabel={`Editar ${item.title}`}
                  disabled={isBusy}
                  onclick={() => onEdit(item)}
                />
                <ActionIconButton
                  icon="trash"
                  tone="danger"
                  title="Remover avaliação"
                  ariaLabel={`Remover ${item.title}`}
                  disabled={isBusy}
                  onclick={() => {
                    confirmingDeleteId = item.id;
                  }}
                />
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

  .date-cell {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    white-space: nowrap;
  }

  .date-box {
    width: 2.15rem;
    height: 2.15rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .date-day {
    font-size: var(--text-xs);
    font-weight: 800;
    line-height: 1;
    color: var(--color-text);
  }

  .date-month {
    font-size: var(--text-2xs);
    font-weight: 700;
    color: var(--color-text-muted);
  }

  .date-meta {
    display: flex;
    flex-direction: column;
    gap: 0.05rem;
  }

  .week-label {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .time-label {
    font-size: 0.7rem;
    color: var(--color-text-muted);
  }

  .info-cell {
    display: flex;
    flex-direction: column;
    gap: 0.12rem;
    min-width: 14rem;
  }

  .title-line {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  .uc-badge {
    padding: 0.12rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-primary-soft);
    color: var(--color-primary-text);
    font-size: var(--text-2xs);
    font-weight: 800;
    flex-shrink: 0;
  }

  .assessment-title {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    white-space: nowrap;
  }

  .assessment-sub {
    font-size: 0.72rem;
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .weight-label {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text-secondary);
    white-space: nowrap;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-secondary);
    white-space: nowrap;
  }

  .status-dot {
    width: 0.42rem;
    height: 0.42rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-text-muted);
    flex-shrink: 0;
  }

  .status-badge.status-official {
    color: var(--color-tint-green-text);
  }

  .status-badge.status-official .status-dot {
    background-color: var(--color-success);
  }

  .status-badge.status-confirmed {
    color: var(--color-tint-blue-text);
  }

  .status-badge.status-confirmed .status-dot {
    background-color: var(--color-tint-blue-text);
  }

  .status-badge.status-pending {
    color: var(--color-warning);
  }

  .status-badge.status-pending .status-dot {
    background-color: var(--color-primary-active);
  }

  .status-badge.status-contested {
    color: var(--color-danger);
  }

  .status-badge.status-contested .status-dot {
    background-color: var(--color-danger);
  }

  .actions-cell {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.2rem;
  }
</style>
