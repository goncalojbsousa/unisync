<script lang="ts">
  import { COURSE_OPTIONS, CURRICULAR_YEAR_OPTIONS } from "$lib/auth/constants";
  import {
    getInstitutionalEmailError,
    getNameError,
    getStudentNumberError,
  } from "$lib/auth/validation";
  import Button from "$lib/components/ui/Button.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import SelectInput from "$lib/components/ui/SelectInput.svelte";
  import Switch from "$lib/components/ui/Switch.svelte";
  import TextInput from "$lib/components/ui/TextInput.svelte";
  import { getCourseLabel, getUserInitials } from "$lib/onboarding/catalog";

  interface Props {
    userName: string;
    studentNumber: string;
    email: string;
    courseId: string;
    curricularYear: number;
    isWorkingStudent: boolean;
    unitsCount: number;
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
    unitsCount,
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

<section class="band" aria-label="Dados pessoais">
  <div class="who">
    <span class="av" aria-hidden="true">{initials}</span>
    <div class="who-copy">
      <span class="eyebrow">
        PERFIL DE ESTUDANTE · {unitsCount} {unitsCount === 1 ? "UC ATIVA" : "UCS ATIVAS"}
      </span>
      <h1>{userName || "Estudante"}</h1>
    </div>
    <div class="acts">
      {#if !isEditing}
        <Button variant="ghost" size="lg" onclick={startEditing}>Editar dados</Button>
      {/if}
      <button type="button" class="out" disabled={isLoggingOut} onclick={onLogout}>
        {isLoggingOut ? "A terminar…" : "Terminar sessão"}
      </button>
    </div>
  </div>

  {#if isEditing}
    <form class="edit-form" onsubmit={handleSave}>
      <div class="edit-grid">
        <TextInput id="profile-name" label="Nome completo" bind:value={draftName} required />
        <TextInput
          id="profile-student-number"
          label="N.º de aluno"
          bind:value={draftStudentNumber}
          required
        />
        <TextInput
          id="profile-email"
          label="Email institucional"
          type="email"
          bind:value={draftEmail}
          required
        />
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
        <Button variant="ghost" onclick={cancelEditing}>Cancelar</Button>
        <Button type="submit" variant="dark">Guardar alterações</Button>
      </div>
    </form>
  {/if}

  <dl class="data">
    <div>
      <MonoLabel as="dt">Número de aluno</MonoLabel>
      <dd class="m num">{studentNumber || "—"}</dd>
    </div>
    <div>
      <MonoLabel as="dt">Email institucional</MonoLabel>
      <dd class="m">{email || "—"}</dd>
    </div>
    <div>
      <MonoLabel as="dt">Curso · Ano curricular</MonoLabel>
      <dd>{courseLabel} · {curricularYear}.º ano</dd>
    </div>
    <div class="tw">
      <div>
        <MonoLabel as="dt">Trabalhador-estudante</MonoLabel>
        <dd class="hint">Não altera as datas das avaliações.</dd>
      </div>
      <Switch
        checked={isWorkingStudent}
        label="Trabalhador-estudante"
        onchange={onToggleWorkingStudent}
      />
    </div>
  </dl>
</section>

<style>
  .band {
    padding: var(--space-6) var(--space-5) 0;
    background-color: var(--color-bg-subtle);
    border-bottom: 1px solid var(--color-border);
  }

  .who {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-4);
  }

  .av {
    width: 3.5rem;
    height: 3.5rem;
    border-radius: var(--radius-lg);
    background-color: var(--color-text);
    color: var(--color-primary);
    display: grid;
    place-items: center;
    font-family: var(--font-mono);
    font-size: 1.1875rem;
    font-weight: 700;
    flex-shrink: 0;
  }

  .who-copy {
    min-width: 0;
  }

  .eyebrow {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.14em;
    color: var(--color-primary-ink);
  }

  h1 {
    margin: 6px 0 0;
    font-size: 1.875rem;
    line-height: 1.05;
    letter-spacing: -0.04em;
    font-weight: 800;
  }

  .acts {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-6);
  }

  .out {
    padding: 0;
    border: 0;
    background: none;
    font-size: 0.90625rem;
    font-weight: 700;
    color: var(--color-danger);
  }

  .out:disabled {
    color: var(--color-text-muted);
    cursor: wait;
  }

  .edit-form {
    margin-top: var(--space-6);
    padding-top: var(--space-5);
    border-top: 1px solid var(--color-border);
  }

  .edit-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-4);
  }

  .form-error {
    margin: var(--space-3) 0 0;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--color-danger);
  }

  .edit-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
    margin-top: var(--space-4);
  }

  .data {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    margin: 1.375rem 0 0;
    border-top: 1px solid var(--color-border);
  }

  .data > div {
    padding: 0.875rem 0;
    border-top: 1px solid var(--color-border-subtle);
  }

  .data > div:first-child {
    border-top: 0;
  }

  dd {
    margin: 7px 0 0;
    font-size: var(--text-base);
    font-weight: 750;
    letter-spacing: -0.01em;
    overflow-wrap: anywhere;
  }

  dd.m {
    font-family: var(--font-mono);
    font-size: 0.9375rem;
    font-weight: 700;
    letter-spacing: 0;
  }

  dd.hint {
    margin-top: 5px;
    font-size: 0.84375rem;
    font-weight: 500;
    color: var(--color-text-muted);
  }

  .tw {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
  }

  @media (hover: hover) and (pointer: fine) {
    .out:hover:not(:disabled) {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  }

  @media (min-width: 960px) {
    .band {
      padding: 2.25rem var(--space-10) 0;
    }

    .who {
      flex-wrap: nowrap;
      gap: var(--space-6);
    }

    .av {
      width: 4.5rem;
      height: 4.5rem;
      font-size: var(--text-xl);
    }

    h1 {
      font-size: 2.5rem;
    }

    .acts {
      width: auto;
      margin-left: auto;
    }

    .edit-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .data {
      grid-template-columns: 0.8fr 1.15fr 1.55fr 1.45fr;
      margin-top: 1.875rem;
    }

    .data > div {
      padding: var(--space-5) 1.75rem;
      border-top: 0;
      border-left: 1px solid var(--color-border);
    }

    .data > div:first-child {
      padding-left: 0;
      border-left: 0;
    }
  }
</style>
