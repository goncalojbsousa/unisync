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
import Button from "$lib/components/ui/Button.svelte";
import Checkbox from "$lib/components/ui/Checkbox.svelte";
import SelectInput from "$lib/components/ui/SelectInput.svelte";
import TextInput from "$lib/components/ui/TextInput.svelte";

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

  await goto("/");
}
</script>

<svelte:head>
  <title>Criar conta · UniSync</title>
</svelte:head>

<AuthLayout
  title="O teu semestre começa aqui."
  subtitle="Cria a tua conta com o email institucional."
>
  <form class="register-form" onsubmit={handleSubmit} novalidate>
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

    <div class="password-row">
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

    <div class="checkboxes">
      <Checkbox
        id="working-student"
        label="Sou trabalhador-estudante"
        helper="Opcional · Podes alterar esta opção no perfil."
        bind:checked={isWorkingStudent}
      />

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
    gap: var(--space-4);
  }

  .password-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }

  .checkboxes {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    margin-top: var(--space-1);
  }

  .submit-block {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin-top: var(--space-1);
  }

  .inline-error {
    margin: 0.375rem 0 0;
    font-size: var(--text-xs);
    color: var(--color-danger);
    font-weight: 500;
  }

  .submit-error {
    margin: 0;
    padding: 0.75rem 0.875rem;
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
    font-weight: 700;
    color: var(--color-text);
    text-align: center;
    display: flex;
    justify-content: center;
    gap: 0.25rem;
  }

  .switch-link:hover {
    text-decoration: underline;
  }

  @media (min-width: 640px) {
    .password-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
