<script lang="ts">
  import { COURSE_OPTIONS, CURRICULAR_YEAR_OPTIONS } from "$lib/auth/constants";
  import {
    getInstitutionalEmailError,
    getNameError,
    getStudentNumberError,
  } from "$lib/auth/validation";
  import Button from "$lib/components/ui/Button.svelte";
  import Checkbox from "$lib/components/ui/Checkbox.svelte";
  import SelectInput from "$lib/components/ui/SelectInput.svelte";
  import TextInput from "$lib/components/ui/TextInput.svelte";
  import { getCourseLabel, getUserInitials } from "$lib/onboarding/catalog";

  interface Props {
    userName: string;
    studentNumber: string;
    email: string;
    courseId: string;
    curricularYear: number;
    isWorkingStudent: boolean;
    isLoggingOut?: boolean;
    onSavePersonalInfo: (data: {
      userName: string;
      studentNumber: string;
      email: string;
      courseId: string;
      curricularYear: number;
    }) => void;
    onToggleWorkingStudent: (checked: boolean) => void;
    onLogout: () => void;
  }

  let {
    userName,
    studentNumber,
    email,
    courseId,
    curricularYear,
    isWorkingStudent,
    isLoggingOut = false,
    onSavePersonalInfo,
    onToggleWorkingStudent,
    onLogout,
  }: Props = $props();

  let isEditing = $state(false);
  let draftName = $state("");
  let draftStudentNumber = $state("");
  let draftEmail = $state("");
  let draftCourseId = $state("");
  let draftYear = $state("3");
  let formError = $state<string | null>(null);

  const initials = $derived(getUserInitials(userName));
  const courseLabel = $derived(getCourseLabel(courseId));

  function startEditing() {
    draftName = userName;
    draftStudentNumber = studentNumber;
    draftEmail = email;
    draftCourseId = courseId;
    draftYear = String(curricularYear);
    formError = null;
    isEditing = true;
  }

  function cancelEditing() {
    formError = null;
    isEditing = false;
  }

  function handleSave(event: SubmitEvent) {
    event.preventDefault();
    const validationError =
      getNameError(draftName) ??
      getStudentNumberError(draftStudentNumber) ??
      getInstitutionalEmailError(draftEmail);

    if (validationError) {
      formError = validationError;
      return;
    }

    onSavePersonalInfo({
      userName: draftName.trim(),
      studentNumber: draftStudentNumber.trim(),
      email: draftEmail.trim(),
      courseId: draftCourseId,
      curricularYear: Number(draftYear) || 1,
    });
    formError = null;
    isEditing = false;
  }
</script>

<section class="personal-card" aria-label="Dados pessoais">
  <!-- Cabeçalho editorial escuro -->
  <div class="identity-banner">
    <div class="banner-top">
      <span class="banner-kicker">CARTÃO DE ESTUDANTE</span>
      {#if !isEditing}
        <button type="button" class="banner-edit-btn" onclick={startEditing}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M11.3 2.7a1.5 1.5 0 0 1 2.1 2.1l-7.2 7.2-2.9.8.8-2.9 7.2-7.2Z"
              stroke="currentColor"
              stroke-width="1.35"
              stroke-linejoin="round"
            />
          </svg>
          <span>Editar</span>
        </button>
      {/if}
    </div>

    <div class="identity-row">
      <span class="avatar-badge" aria-hidden="true">{initials}</span>
      <div class="identity-copy">
        <strong class="identity-name">{userName}</strong>
        <div class="identity-pills">
          <span class="role-pill">Estudante · UNIPVC</span>
          <span class="year-pill">{curricularYear}.º ano</span>
        </div>
      </div>
    </div>
  </div>

  <div class="card-body">
    {#if isEditing}
      <form class="edit-form" onsubmit={handleSave}>
        <div class="edit-row identity-cols">
          <TextInput id="profile-name" label="Nome completo" bind:value={draftName} required />
          <TextInput
            id="profile-student-number"
            label="N.º de aluno"
            bind:value={draftStudentNumber}
            required
          />
        </div>

        <TextInput
          id="profile-email"
          label="Email institucional"
          type="email"
          bind:value={draftEmail}
          required
        />

        <div class="edit-row academic-cols">
          <SelectInput
            id="profile-course"
            label="Curso"
            bind:value={draftCourseId}
            options={COURSE_OPTIONS}
          />
          <SelectInput
            id="profile-year"
            label="Ano curricular"
            bind:value={draftYear}
            options={CURRICULAR_YEAR_OPTIONS}
          />
        </div>

        {#if formError}
          <p class="form-error" role="alert">{formError}</p>
        {/if}

        <div class="edit-actions">
          <Button variant="ghost" size="sm" fullWidth onclick={cancelEditing}>Cancelar</Button>
          <Button type="submit" size="sm" fullWidth>Guardar</Button>
        </div>
      </form>
    {:else}
      <dl class="details-list">
        <div class="detail-row">
          <span class="detail-icon detail-icon-blue" aria-hidden="true">
            <svg viewBox="0 0 18 18" fill="none">
              <rect
                x="2.25"
                y="3.75"
                width="13.5"
                height="10.5"
                rx="2"
                stroke="currentColor"
                stroke-width="1.4"
              />
              <circle cx="6.25" cy="8.25" r="1.4" stroke="currentColor" stroke-width="1.3" />
              <path
                d="M10.25 7.5H13.25M10.25 10.25H12.5"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <div class="detail-copy">
            <dt class="detail-label">N.º DE ALUNO</dt>
            <dd class="detail-value strong">{studentNumber}</dd>
          </div>
        </div>

        <div class="detail-row">
          <span class="detail-icon detail-icon-teal" aria-hidden="true">
            <svg viewBox="0 0 18 18" fill="none">
              <rect
                x="2.25"
                y="3.75"
                width="13.5"
                height="10.5"
                rx="2"
                stroke="currentColor"
                stroke-width="1.4"
              />
              <path
                d="M3 5L9 9.75L15 5"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <div class="detail-copy">
            <dt class="detail-label">EMAIL INSTITUCIONAL</dt>
            <dd class="detail-value">{email}</dd>
          </div>
        </div>

        <div class="detail-row">
          <span class="detail-icon detail-icon-amber" aria-hidden="true">
            <svg viewBox="0 0 18 18" fill="none">
              <path
                d="M2.25 7L9 3.75L15.75 7L9 10.25L2.25 7Z"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linejoin="round"
              />
              <path
                d="M5 8.5V12.25C5 13.2 6.8 14.25 9 14.25C11.2 14.25 13 13.2 13 12.25V8.5"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <div class="detail-copy">
            <dt class="detail-label">CURSO E ANO</dt>
            <dd class="detail-value strong">{courseLabel}</dd>
            <dd class="detail-sub">{curricularYear}.º ano · 2025/26</dd>
          </div>
        </div>
      </dl>
    {/if}

    <div class="status-card" class:is-active={isWorkingStudent}>
      <Checkbox
        id="working-student"
        label="Sou trabalhador-estudante"
        bind:checked={() => isWorkingStudent, (value) => onToggleWorkingStudent(value)}
      />
      <p class="status-helper">
        Ativa esta opção se tens este estatuto. Não altera as datas das avaliações.
      </p>
    </div>

    <div class="card-footer">
      <Button variant="danger" size="sm" fullWidth disabled={isLoggingOut} onclick={onLogout}>
        <svg class="logout-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M6.5 2.5H3.75A1.25 1.25 0 0 0 2.5 3.75v8.5A1.25 1.25 0 0 0 3.75 13.5H6.5M10.5 11L13.5 8L10.5 5M13.5 8H6"
            stroke="currentColor"
            stroke-width="1.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>{isLoggingOut ? "A terminar sessão..." : "Terminar sessão"}</span>
      </Button>
    </div>
  </div>
</section>

<style>
  .personal-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-md);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .identity-banner {
    background-color: var(--color-surface);
    color: var(--color-text);
    padding: var(--space-4) var(--space-5);
    border-bottom: 1px solid var(--color-border-hairline);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .banner-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .banner-kicker {
    font-size: 0.625rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--color-text-muted);
  }

  .banner-edit-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.28rem 0.7rem;
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: 0.6875rem;
    font-weight: 600;
    box-shadow: var(--shadow-tactile-xs);
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .banner-edit-btn:hover {
    border-color: var(--color-border-strong);
    background-color: var(--color-surface-card);
  }

  .banner-edit-btn svg {
    width: 0.78rem;
    height: 0.78rem;
  }

  .identity-row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .avatar-badge {
    width: 3rem;
    height: 3rem;
    border-radius: var(--radius-md);
    background-color: var(--color-tint-amber-bg);
    color: var(--color-tint-amber-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-base);
    font-weight: 800;
    flex-shrink: 0;
  }

  .identity-copy {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    min-width: 0;
  }

  .identity-name {
    font-size: var(--text-lg);
    font-weight: 800;
    color: var(--color-text);
    line-height: 1.15;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .identity-pills {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    flex-wrap: wrap;
  }

  .role-pill {
    font-size: 0.6875rem;
    color: var(--color-text-muted);
  }

  .year-pill {
    padding: 0.12rem 0.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-tint-blue-bg);
    color: var(--color-tint-blue-text);
    font-size: 0.625rem;
    font-weight: 700;
  }

  .card-body {
    flex: 1;
    padding: var(--space-3) var(--space-5) var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .details-list {
    margin: 0;
    display: flex;
    flex-direction: column;
  }

  .detail-row {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    padding: 0.55rem 0;
    border-bottom: 1px solid var(--color-border-hairline);
  }

  .detail-row:first-child {
    padding-top: 0.15rem;
  }

  .detail-row:last-child {
    border-bottom: none;
    padding-bottom: 0.15rem;
  }

  .detail-icon {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface-card);
    color: var(--color-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 0.1rem;
  }

  .detail-icon-blue {
    background-color: var(--color-tint-blue-bg);
    color: var(--color-tint-blue-text);
  }

  .detail-icon-teal {
    background-color: var(--color-tint-teal-bg);
    color: var(--color-tint-teal-text);
  }

  .detail-icon-amber {
    background-color: var(--color-tint-amber-bg);
    color: var(--color-tint-amber-text);
  }

  .detail-icon svg {
    width: 1rem;
    height: 1rem;
  }

  .detail-copy {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
  }

  .detail-label {
    font-size: 0.625rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--color-text-muted);
  }

  .detail-value {
    margin: 0;
    font-size: 0.84rem;
    color: var(--color-text);
    word-break: break-word;
  }

  .detail-value.strong {
    font-weight: 700;
  }

  .detail-sub {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .edit-form {
    --control-height: 2rem;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .edit-row {
    display: grid;
    gap: 0.5rem;
  }

  .edit-row.identity-cols {
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  }

  .edit-row.academic-cols {
    grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  }

  .edit-form :global(.field) {
    gap: 0.18rem;
  }

  .edit-form :global(.label) {
    font-size: 0.6875rem;
  }

  .edit-form :global(.input),
  .edit-form :global(.select) {
    font-size: 0.78rem;
    padding-left: 0.65rem;
  }

  .edit-form :global(.select) {
    padding-right: 1.85rem;
  }

  .edit-form :global(.chevron) {
    right: 0.55rem;
    width: 0.85rem;
    height: 0.85rem;
  }

  .form-error {
    margin: 0;
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-danger);
  }

  .edit-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-2);
    padding-top: var(--space-1);
  }

  .status-card {
    padding: 0.7rem 0.85rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .status-card.is-active {
    background-color: var(--color-primary-soft);
    border-color: var(--color-border-strong);
  }

  .status-helper {
    margin: 0;
    font-size: 0.7rem;
    color: var(--color-text-muted);
    line-height: 1.4;
    padding-left: 1.65rem;
  }

  .card-footer {
    margin-top: auto;
    padding-top: var(--space-2);
  }

  .logout-icon {
    width: 0.9rem;
    height: 0.9rem;
    flex-shrink: 0;
  }
</style>
