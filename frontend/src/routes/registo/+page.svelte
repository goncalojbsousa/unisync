<script lang="ts">
import { goto } from "$app/navigation";
import { COURSE_OPTIONS, CURRICULAR_YEAR_OPTIONS, MIN_PASSWORD_LENGTH } from "$lib/auth/constants";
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

let nameTouched = $state(false);
let studentNumberTouched = $state(false);
let emailTouched = $state(false);
let passwordTouched = $state(false);
let confirmTouched = $state(false);
let errors = $state<RegisterFormErrors>({});
let submitError = $state<string | null>(null);
let isSubmitting = $state(false);

const nameError = $derived.by(() => {
  if (errors.name) return errors.name;
  if (!nameTouched) return null;
  if (!name.trim()) return "Indica o teu nome completo.";
  if (name.trim().length < 2) return "O nome deve ter pelo menos 2 caracteres.";
  return null;
});

const studentNumberError = $derived.by(() => {
  if (errors.studentNumber) return errors.studentNumber;
  if (!studentNumberTouched) return null;
  const trimmed = studentNumber.trim();
  if (!trimmed) return "Indica o teu número de aluno.";
  if (!/^\d{4,12}$/.test(trimmed)) return "Usa apenas dígitos (4 a 12 números).";
  return null;
});

const hasInvalidEmail = $derived(
  emailTouched && email.trim().length > 0 && !isInstitutionalEmail(email)
);

const emailError = $derived(
  errors.email ?? (hasInvalidEmail ? getInstitutionalEmailError(email) : null)
);

const emailSuccess = $derived(
  !emailError && email.trim().length > 0 && isInstitutionalEmail(email)
    ? "✓ Email institucional válido."
    : null
);

const passwordMissingChars = $derived(Math.max(0, MIN_PASSWORD_LENGTH - password.length));

const passwordError = $derived.by(() => {
  if (errors.password) return errors.password;
  if (passwordTouched && password.length > 0 && password.length < MIN_PASSWORD_LENGTH) {
    return `Faltam ${passwordMissingChars} ${passwordMissingChars === 1 ? "caractere" : "caracteres"} (mínimo ${MIN_PASSWORD_LENGTH}).`;
  }
  return null;
});

const passwordSuccess = $derived(
  !passwordError && password.length >= MIN_PASSWORD_LENGTH
    ? `✓ Comprimento válido (${password.length} caracteres).`
    : null
);

const passwordHelper = $derived(
  password.length > 0 && password.length < MIN_PASSWORD_LENGTH
    ? `Faltam ${passwordMissingChars} ${passwordMissingChars === 1 ? "caractere" : "caracteres"} (mínimo ${MIN_PASSWORD_LENGTH}).`
    : `Pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`
);

const confirmPasswordError = $derived.by(() => {
  if (errors.confirmPassword) return errors.confirmPassword;
  if ((confirmTouched || confirmPassword.length > 0) && confirmPassword !== password) {
    return "As palavras-passe não coincidem.";
  }
  return null;
});

const confirmPasswordSuccess = $derived(
  !confirmPasswordError &&
    confirmPassword.length >= MIN_PASSWORD_LENGTH &&
    confirmPassword === password
    ? "✓ As palavras-passe coincidem."
    : null
);

const validationSummary = $derived.by(() => {
  const labels: Array<[keyof RegisterFormErrors, string]> = [
    ["name", "Nome completo"],
    ["studentNumber", "N.º de aluno"],
    ["email", "Email institucional"],
    ["password", "Palavra-passe"],
    ["confirmPassword", "Confirmar palavra-passe"],
    ["acceptedTerms", "Termos de utilização"],
  ];
  return labels.filter(([key]) => Boolean(errors[key])).map(([, label]) => label);
});

const FIELD_ID_BY_ERROR: Record<keyof RegisterFormErrors, string> = {
  name: "register-name",
  studentNumber: "register-student-number",
  email: "register-email",
  password: "register-password",
  confirmPassword: "register-confirm-password",
  acceptedTerms: "accept-terms",
};

function clearFieldError(field: keyof RegisterFormErrors) {
  if (errors[field]) {
    errors = { ...errors, [field]: undefined };
  }
  if (submitError) {
    submitError = null;
  }
}

$effect(() => {
  if (name.trim().length >= 2 && errors.name) clearFieldError("name");
});

$effect(() => {
  if (/^\d{4,12}$/.test(studentNumber.trim()) && errors.studentNumber) {
    clearFieldError("studentNumber");
  }
});

$effect(() => {
  if (isInstitutionalEmail(email) && errors.email) clearFieldError("email");
});

$effect(() => {
  if (password.length >= MIN_PASSWORD_LENGTH && errors.password) clearFieldError("password");
});

$effect(() => {
  if (confirmPassword === password && confirmPassword.length > 0 && errors.confirmPassword) {
    clearFieldError("confirmPassword");
  }
});

$effect(() => {
  if (acceptedTerms && errors.acceptedTerms) clearFieldError("acceptedTerms");
});

async function handleSubmit(event: SubmitEvent) {
  event.preventDefault();
  submitError = null;
  nameTouched = true;
  studentNumberTouched = true;
  emailTouched = true;
  passwordTouched = true;
  confirmTouched = true;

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

  const firstErrorKey = (Object.keys(validationErrors) as Array<keyof RegisterFormErrors>)[0];
  if (firstErrorKey) {
    document.getElementById(FIELD_ID_BY_ERROR[firstErrorKey])?.focus();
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
    submitError = result.error ?? "Não foi possível criar a conta. Tenta novamente.";
    return;
  }

  saveOnboardingDraft({
    completed: false,
    userName: name.trim(),
    email: email.trim().toLowerCase(),
    studentNumber: studentNumber.trim(),
    courseId,
    curricularYear: Number(curricularYear),
    isWorkingStudent,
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
        error={nameError}
        bind:value={name}
        onblur={() => {
          nameTouched = true;
        }}
      />

      <TextInput
        id="register-student-number"
        label="N.º de aluno"
        placeholder="202312345"
        required
        error={studentNumberError}
        bind:value={studentNumber}
        onblur={() => {
          studentNumberTouched = true;
        }}
      />
    </div>

    <TextInput
      id="register-email"
      label="Email institucional"
      type="email"
      placeholder="ines.martins@ipvc.pt"
      helper="Só são aceites endereços terminados em @ipvc.pt."
      success={emailSuccess}
      autocomplete="email"
      required
      error={emailError}
      bind:value={email}
      onblur={() => {
        emailTouched = true;
      }}
    />

    <div class="field-row equal-row">
      <TextInput
        id="register-password"
        label="Palavra-passe"
        type="password"
        placeholder="••••••••••••"
        helper={passwordHelper}
        success={passwordSuccess}
        autocomplete="new-password"
        required
        error={passwordError}
        bind:value={password}
        onblur={() => {
          passwordTouched = true;
        }}
      />

      <TextInput
        id="register-confirm-password"
        label="Confirmar palavra-passe"
        type="password"
        placeholder="••••••••••••"
        success={confirmPasswordSuccess}
        autocomplete="new-password"
        required
        error={confirmPasswordError}
        bind:value={confirmPassword}
        onblur={() => {
          confirmTouched = true;
        }}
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

    {#if validationSummary.length > 0}
      <div class="alert-box" role="alert">
        <strong class="alert-title">Revê os seguintes campos antes de continuar:</strong>
        <p class="alert-desc">{validationSummary.join(" · ")}</p>
      </div>
    {:else if submitError}
      <div class="alert-box" role="alert">
        <strong class="alert-title">Não foi possível concluir o registo</strong>
        <p class="alert-desc">{submitError}</p>
      </div>
    {/if}

    <div class="submit-block">
      <Button type="submit" fullWidth disabled={hasInvalidEmail} loading={isSubmitting}>
        {isSubmitting ? "A criar conta..." : "Criar conta"}
      </Button>

      {#if hasInvalidEmail}
        <p class="inline-error" role="alert">
          Corrige o email institucional para poderes criar a conta.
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
    gap: 0.55rem;
  }

  .field-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.65rem;
  }

  .checkboxes {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    margin-top: 0.15rem;
  }

  .working-student-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    padding: 0.4rem 0.65rem;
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
    padding: 0.175rem 0.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    color: var(--color-text-muted);
    font-size: 0.65rem;
    font-weight: 500;
    line-height: 1.2;
  }

  .info-icon {
    width: 0.75rem;
    height: 0.75rem;
    color: var(--color-text-muted);
    flex-shrink: 0;
  }

  .submit-block {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    margin-top: 0.15rem;
  }

  .inline-error {
    margin: 0.2rem 0 0;
    font-size: 0.6875rem;
    color: var(--color-danger);
    font-weight: 500;
  }

  .alert-box {
    padding: 0.55rem 0.75rem;
    border-radius: var(--radius-md);
    background-color: var(--color-danger-bg);
    border: 1px solid var(--color-danger-border);
    color: var(--color-danger);
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .alert-title {
    font-size: var(--text-xs);
    font-weight: 700;
    line-height: 1.3;
  }

  .alert-desc {
    margin: 0;
    font-size: 0.72rem;
    line-height: 1.4;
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
