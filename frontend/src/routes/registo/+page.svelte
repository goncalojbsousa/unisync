<script lang="ts">
import { goto } from "$app/navigation";
import { COURSE_OPTIONS, CURRICULAR_YEAR_OPTIONS } from "$lib/auth/constants";
import { registerWithEmail } from "$lib/auth/service";
import {
  getInstitutionalEmailError,
  isInstitutionalEmail,
  type RegisterFormErrors,
  validateRegisterForm,
} from "$lib/auth/validation";
import AuthLayout from "$lib/components/auth/AuthLayout.svelte";
import ProposalPreviewCard from "$lib/components/auth/ProposalPreviewCard.svelte";
import Button from "$lib/components/ui/Button.svelte";
import Checkbox from "$lib/components/ui/Checkbox.svelte";
import SelectInput from "$lib/components/ui/SelectInput.svelte";
import TextInput from "$lib/components/ui/TextInput.svelte";
import { saveOnboardingDraft } from "$lib/onboarding/storage";

let name = $state("");
let studentNumber = $state("");
let email = $state("");
let password = $state("");
let confirmPassword = $state("");
let courseId = $state(COURSE_OPTIONS[0].value);
let curricularYear = $state("3");
let isWorkingStudent = $state(false);
let acceptedTerms = $state(false);

let emailTouched = $state(false);
let errors = $state<RegisterFormErrors>({});
let submitError = $state<string | null>(null);
let isSubmitting = $state(false);

const hasInvalidEmail = $derived(
  emailTouched && email.trim().length > 0 && !isInstitutionalEmail(email)
);

const emailError = $derived(
  errors.email ?? (hasInvalidEmail ? getInstitutionalEmailError(email) : null)
);

async function handleSubmit(event: SubmitEvent) {
  event.preventDefault();
  submitError = null;
  emailTouched = true;

  const validationErrors = validateRegisterForm({
    name,
    studentNumber,
    email,
    password,
    confirmPassword,
    courseId,
    curricularYear,
    acceptedTerms,
  });
  errors = validationErrors;

  if (Object.keys(validationErrors).length > 0) {
    return;
  }

  isSubmitting = true;
  const result = await registerWithEmail({
    name,
    studentNumber,
    email,
    password,
    courseId,
    curricularYear: Number(curricularYear),
    isWorkingStudent,
  });
  isSubmitting = false;

  if (!result.ok) {
    submitError = result.error ?? "Não foi possível criar a conta.";
    return;
  }

  saveOnboardingDraft({
    completed: false,
    userName: name.trim(),
    studentNumber: studentNumber.trim(),
    courseId,
    curricularYear: Number(curricularYear),
    units: [],
  });

  await goto("/onboarding");
}
</script>

<svelte:head>
  <title>Criar conta · UniSync</title>
</svelte:head>

<AuthLayout
  title="O teu semestre começa aqui."
  subtitle="Cria a tua conta com o email institucional."
  heroEyebrow="PROPOSTAS E VOTAÇÃO AO VIVO."
  heroHeading="Decide em conjunto."
  heroSubtitle="Propõe alterações de datas e vota em tempo real com a tua turma."
  compact
>
  {#snippet heroCard()}
    <ProposalPreviewCard />
  {/snippet}

  <form class="register-form" onsubmit={handleSubmit} novalidate>
    <div class="field-row identity-row">
      <TextInput
        id="register-name"
        label="Nome completo"
        placeholder="Inês Martins"
        autocomplete="name"
        required
        error={errors.name}
        bind:value={name}
      />

      <TextInput
        id="register-student-number"
        label="N.º de aluno"
        placeholder="202312345"
        required
        error={errors.studentNumber}
        bind:value={studentNumber}
      />
    </div>

    <TextInput
      id="register-email"
      label="Email institucional"
      type="email"
      placeholder="ines.martins@ipvc.pt"
      helper="Só são aceites endereços @ipvc.pt."
      autocomplete="email"
      required
      error={emailError}
      bind:value={email}
      onblur={() => {
        emailTouched = true;
        if (errors.email && isInstitutionalEmail(email)) {
          errors = { ...errors, email: undefined };
        }
      }}
    />

    <div class="field-row equal-row">
      <TextInput
        id="register-password"
        label="Palavra-passe"
        type="password"
        placeholder="••••••••••••"
        helper="Pelo menos 8 caracteres."
        autocomplete="new-password"
        required
        error={errors.password}
        bind:value={password}
      />

      <TextInput
        id="register-confirm-password"
        label="Confirmar palavra-passe"
        type="password"
        placeholder="••••••••••••"
        autocomplete="new-password"
        required
        error={errors.confirmPassword}
        bind:value={confirmPassword}
      />
    </div>

    <div class="field-row academic-row">
      <SelectInput
        id="register-course"
        label="Curso"
        options={COURSE_OPTIONS}
        required
        bind:value={courseId}
      />

      <SelectInput
        id="register-year"
        label="Ano curricular"
        options={CURRICULAR_YEAR_OPTIONS}
        required
        bind:value={curricularYear}
      />
    </div>

    <div class="checkboxes">
      <div class="working-student-row" class:is-checked={isWorkingStudent}>
        <Checkbox
          id="working-student"
          label="Sou trabalhador-estudante"
          bind:checked={isWorkingStudent}
        />

        <span class="info-pill">
          <svg
            class="info-icon"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.3" />
            <path d="M8 7.2V11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
            <circle cx="8" cy="5" r="0.85" fill="currentColor" />
          </svg>
          <span>Opcional · Alterável no perfil</span>
        </span>
      </div>

      <div>
        <Checkbox
          id="accept-terms"
          label="Aceito os termos de utilização e a política de privacidade."
          required
          bind:checked={acceptedTerms}
        />
        {#if errors.acceptedTerms}
          <p class="inline-error" role="alert">{errors.acceptedTerms}</p>
        {/if}
      </div>
    </div>

    {#if submitError}
      <p class="submit-error" role="alert">{submitError}</p>
    {/if}

    <div class="submit-block">
      <Button type="submit" fullWidth disabled={hasInvalidEmail} loading={isSubmitting}>
        Criar conta
      </Button>

      {#if hasInvalidEmail}
        <p class="inline-error" role="alert">
          Corrige o email institucional para criares a conta.
        </p>
      {/if}
    </div>
  </form>

  {#snippet footer()}
    <p class="switch-auth">
      <span>Já tens conta?</span>
      <a class="switch-link" href="/login">Entrar</a>
    </p>
  {/snippet}
</AuthLayout>

<style>
  .register-form {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .field-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .checkboxes {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin-top: var(--space-1);
  }

  .working-student-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border);
    transition: border-color var(--transition-fast);
  }

  .working-student-row.is-checked {
    border-color: var(--color-border-strong);
  }

  .info-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    color: var(--color-text-muted);
    font-size: 0.6875rem;
    font-weight: 500;
    line-height: 1.2;
  }

  .info-icon {
    width: 0.8125rem;
    height: 0.8125rem;
    color: var(--color-text-muted);
    flex-shrink: 0;
  }

  .submit-block {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin-top: var(--space-1);
  }

  .inline-error {
    margin: 0.25rem 0 0;
    font-size: var(--text-xs);
    color: var(--color-danger);
    font-weight: 500;
  }

  .submit-error {
    margin: 0;
    padding: 0.625rem 0.875rem;
    border-radius: var(--radius-md);
    background-color: var(--color-danger-bg);
    border: 1px solid var(--color-danger-border);
    color: var(--color-danger);
    font-size: var(--text-xs);
    font-weight: 500;
  }

  .switch-auth {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    text-align: center;
    display: flex;
    justify-content: center;
    gap: 0.25rem;
  }

  .switch-link {
    color: var(--color-text);
    font-weight: 700;
  }

  .switch-link:hover {
    text-decoration: underline;
  }

  @media (min-width: 640px) {
    .identity-row {
      grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    }

    .equal-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .academic-row {
      grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    }
  }
</style>
