<script lang="ts">
  import { ROLE_SUMMARY } from "$lib/admin/users";
  import type { UserRole } from "$lib/auth/roles";
  import { getUserInitials } from "$lib/utils/text";

  interface Props {
    name: string;
    email: string;
    role: UserRole;
    isSelf?: boolean;
    banned?: boolean;
    academicSummary?: string;
    isWorkingStudent?: boolean;
  }

  let {
    name,
    email,
    role,
    isSelf = false,
    banned = false,
    academicSummary = "",
    isWorkingStudent = false,
  }: Props = $props();

  const roleInfo = $derived(ROLE_SUMMARY[role]);
</script>

<div class="preview-card">
  <div class="preview-user">
    <span class="preview-avatar" aria-hidden="true">{getUserInitials(name)}</span>
    <div class="preview-identity">
      <div class="preview-name-row">
        <strong class="preview-name">{name}</strong>
        {#if isSelf}
          <span class="self-tag">Tu</span>
        {/if}
      </div>
      <span class="preview-email">{email}</span>
    </div>
  </div>

  <div class="preview-meta">
    <span class="preview-role">{roleInfo.label}</span>
    <span class="preview-status" class:is-banned={banned}>
      <span class="status-dot" aria-hidden="true"></span>
      {banned ? "Suspenso" : "Ativo"}
    </span>
  </div>

  {#if academicSummary || isWorkingStudent}
    <div class="preview-academic">
      {#if academicSummary}
        <span>{academicSummary}</span>
      {/if}
      {#if isWorkingStudent}
        <span class="working-tag">Trabalhador-estudante</span>
      {/if}
    </div>
  {/if}

  <p class="preview-desc">{roleInfo.description}</p>
</div>

<style>
  .preview-card {
    padding: var(--space-4);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .preview-user {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-width: 0;
  }

  .preview-avatar {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-md);
    background-color: var(--color-primary-soft);
    color: var(--color-primary-ink);
    font-size: var(--text-xs);
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .preview-identity {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .preview-name-row {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-width: 0;
  }

  .preview-name {
    font-size: var(--text-sm);
    font-weight: 750;
    color: var(--color-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .self-tag {
    padding: 0.08rem 0.4rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary-soft);
    color: var(--color-primary-text);
    font-size: var(--text-2xs);
    font-weight: 700;
    flex-shrink: 0;
  }

  .preview-email {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .preview-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border-subtle);
  }

  .preview-role {
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .preview-status {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-success);
  }

  .status-dot {
    width: 0.4375rem;
    height: 0.4375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-load-low);
  }

  .preview-status.is-banned {
    color: var(--color-danger);
  }

  .preview-status.is-banned .status-dot {
    background-color: var(--color-danger);
  }

  .preview-academic {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .working-tag {
    align-self: flex-start;
    padding: 0.16rem 0.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-tint-blue-bg);
    color: var(--color-tint-blue-text);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .preview-desc {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.5;
    color: var(--color-text-muted);
  }
</style>
