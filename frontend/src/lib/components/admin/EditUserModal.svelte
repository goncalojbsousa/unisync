<script lang="ts">
  import {
    type ManagedUser,
    ROLE_OPTIONS,
    ROLE_SUMMARY,
    type UpdateManagedUserInput,
  } from "$lib/admin/users";
  import {
    COURSE_OPTIONS,
    CURRICULAR_YEAR_OPTIONS,
    INSTITUTIONAL_EMAIL_DOMAIN,
    MIN_PASSWORD_LENGTH,
  } from "$lib/auth/constants";
  import type { UserRole } from "$lib/auth/roles";
  import Button from "$lib/components/ui/Button.svelte";
  import Checkbox from "$lib/components/ui/Checkbox.svelte";
  import SelectInput, { type SelectOption } from "$lib/components/ui/SelectInput.svelte";
  import SplitModal from "$lib/components/ui/SplitModal.svelte";
  import TextInput from "$lib/components/ui/TextInput.svelte";
  import { getUserInitials } from "$lib/onboarding/catalog";

  interface Props {
    user: ManagedUser | null;
    isSelf?: boolean;
    saving?: boolean;
    errorMessage?: string | null;
    onClose: () => void;
    onSave: (userId: string, input: UpdateManagedUserInput) => void;
  }

  const EDIT_COURSE_OPTIONS: SelectOption[] = [
    { value: "", label: "Sem curso definido" },
    ...COURSE_OPTIONS,
  ];

  const EDIT_YEAR_OPTIONS: SelectOption[] = [
    { value: "", label: "Não definido" },
    ...CURRICULAR_YEAR_OPTIONS,
  ];

  let {
    user,
    isSelf = false,
    saving = false,
    errorMessage = null,
    onClose,
    onSave,
  }: Props = $props();

  let name = $state("");
  let email = $state("");
  let role = $state<UserRole>("student");
  let studentNumber = $state("");
  let courseId = $state("");
  let curricularYear = $state("");
  let isWorkingStudent = $state(false);
  let newPassword = $state("");
  let localError = $state<string | null>(null);
  let lastId = $state<string | null>(null);

  $effect(() => {
    const nextId = user?.id ?? null;
    if (user && nextId !== lastId) {
      lastId = nextId;
      name = user.name;
      email = user.email;
      role = user.role;
      studentNumber = user.studentNumber ?? "";
      courseId = user.courseId ?? "";
      curricularYear = user.curricularYear ? String(user.curricularYear) : "";
      isWorkingStudent = Boolean(user.isWorkingStudent);
      newPassword = "";
      localError = null;
    } else if (!user) {
      lastId = null;
    }
  });

  const displayName = $derived(name.trim() || user?.name || "Utilizador");
  const displayEmail = $derived(email.trim() || user?.email || "nome@ipvc.pt");
  const initials = $derived(getUserInitials(displayName));
  const roleInfo = $derived(ROLE_SUMMARY[role] ?? ROLE_SUMMARY.student);
  const selectedCourseLabel = $derived(
    COURSE_OPTIONS.find((item) => item.value === courseId)?.label ?? null
  );
  const academicSummary = $derived(
    [
      studentNumber.trim() ? `N.º ${studentNumber.trim()}` : null,
      selectedCourseLabel,
      curricularYear ? `${curricularYear}.º ano` : null,
    ]
      .filter(Boolean)
      .join(" · ")
  );

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (!user) return;
    localError = null;

    if (!name.trim()) {
      localError = "Indica o nome completo do utilizador.";
      return;
    }
    if (!email.trim().toLowerCase().endsWith(INSTITUTIONAL_EMAIL_DOMAIN)) {
      localError = `O email deve terminar em ${INSTITUTIONAL_EMAIL_DOMAIN}.`;
      return;
    }
    if (newPassword.length > 0 && newPassword.length < MIN_PASSWORD_LENGTH) {
      localError = `A nova palavra-passe deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
      return;
    }

    onSave(user.id, {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: isSelf ? undefined : role,
      studentNumber: studentNumber.trim() || null,
      courseId: courseId || null,
      curricularYear: curricularYear ? Number(curricularYear) : null,
      isWorkingStudent,
      newPassword: newPassword.length > 0 ? newPassword : undefined,
    });
  }
</script>

<SplitModal
  open={user !== null}
  titleId="edit-user-title"
  title="Editar utilizador"
  subtitle="Atualiza os dados da conta institucional, papel de acesso e perfil académico."
  previewLabel="Pré-visualização da conta"
  {onClose}
  onSubmit={handleSubmit}
>
  {#snippet icon()}
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="8" cy="6.5" r="2.75" stroke="currentColor" stroke-width="1.6" />
      <path
        d="M3 16c.5-2.6 2.4-4 5-4s4.5 1.4 5 4"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
      <path
        d="M12.8 11.7L16.3 8.2L17.8 9.7L14.3 13.2L12.3 13.7L12.8 11.7Z"
        stroke="currentColor"
        stroke-width="1.4"
        stroke-linejoin="round"
      />
    </svg>
  {/snippet}

  {#snippet details()}
    <span class="pane-kicker">DETALHES DA CONTA</span>

    <TextInput
      id="edit-user-name"
      label="Nome completo"
      placeholder="Ex.: Helena Costa"
      required
      bind:value={name}
    />

    <TextInput
      id="edit-user-email"
      label="Email institucional"
      type="email"
      placeholder="nome@ipvc.pt"
      helper="Apenas endereços @ipvc.pt são permitidos."
      required
      bind:value={email}
    />

    <div class="two-cols">
      <SelectInput
        id="edit-user-role"
        label="Papel na plataforma"
        disabled={isSelf}
        helper={isSelf ? "Não podes alterar o teu próprio papel." : undefined}
        bind:value={role}
        options={ROLE_OPTIONS}
      />

      <TextInput
        id="edit-user-student-number"
        label="Número de aluno"
        placeholder="Ex.: 28419"
        bind:value={studentNumber}
      />
    </div>

    <div class="two-cols">
      <SelectInput
        id="edit-user-course"
        label="Curso"
        bind:value={courseId}
        options={EDIT_COURSE_OPTIONS}
      />

      <SelectInput
        id="edit-user-year"
        label="Ano curricular"
        bind:value={curricularYear}
        options={EDIT_YEAR_OPTIONS}
      />
    </div>

    <Checkbox
      id="edit-user-working-student"
      label="Estatuto de trabalhador-estudante"
      bind:checked={isWorkingStudent}
    />

    <TextInput
      id="edit-user-password"
      label="Nova palavra-passe (opcional)"
      type="password"
      placeholder="Deixar em branco para manter"
      helper="Mínimo 8 caracteres caso pretendas redefinir a palavra-passe."
      bind:value={newPassword}
    />
  {/snippet}

  {#snippet preview()}
    <span class="pane-kicker">PRÉ-VISUALIZAÇÃO DA CONTA</span>

    <div class="preview-card">
      <div class="preview-user">
        <span class="preview-avatar" aria-hidden="true">{initials}</span>
        <div class="preview-identity">
          <div class="preview-name-row">
            <strong class="preview-name">{displayName}</strong>
            {#if isSelf}
              <span class="self-tag">Tu</span>
            {/if}
          </div>
          <span class="preview-email">{displayEmail}</span>
        </div>
      </div>

      <div class="preview-meta">
        <span class="preview-role">{roleInfo.label}</span>
        <span class="preview-status" class:is-banned={Boolean(user?.banned)}>
          <span class="status-dot" aria-hidden="true"></span>
          {user?.banned ? "Suspenso" : "Ativo"}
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

    {#if localError || errorMessage}
      <p class="form-error" role="alert">{localError || errorMessage}</p>
    {/if}

    <div class="modal-actions">
      <Button variant="ghost" disabled={saving} onclick={onClose}>Cancelar</Button>
      <Button type="submit" loading={saving}>Guardar alterações</Button>
    </div>
  {/snippet}
</SplitModal>

<style>
  .pane-kicker {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .two-cols {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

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

  .form-error {
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    background-color: var(--color-danger-bg);
    border: 1px solid var(--color-danger-border);
    color: var(--color-danger);
    font-size: var(--text-xs);
    font-weight: 600;
  }

  .modal-actions {
    margin-top: auto;
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
  }

  @media (min-width: 560px) {
    .two-cols {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
