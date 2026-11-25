<script lang="ts">
  import { goto } from "$app/navigation";
  import { loginWithEmail } from "$lib/auth/service";
  import {
    getInstitutionalEmailError,
    isInstitutionalEmail,
    type LoginFormErrors,
    validateLoginForm,
  } from "$lib/auth/validation";
  import AuthLayout from "$lib/components/auth/AuthLayout.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import Checkbox from "$lib/components/ui/Checkbox.svelte";
  import TextInput from "$lib/components/ui/TextInput.svelte";
  import { syncProfileFromServer } from "$lib/onboarding/service";

  let email = $state("");
  let password = $state("");
  let rememberMe = $state(true);

  let emailTouched = $state(false);
  let errors = $state<LoginFormErrors>({});
  let submitError = $state<string | null>(null);
  let isSubmitting = $state(false);

  const emailError = $derived(
    errors.email ?? (emailTouched && email.trim() ? getInstitutionalEmailError(email) : null)
  );

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    submitError = null;
    emailTouched = true;

    const validationErrors = validateLoginForm({ email, password });
    errors = validationErrors;

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    isSubmitting = true;
    const result = await loginWithEmail({ email, password, rememberMe });
    isSubmitting = false;

    if (!result.ok) {
      submitError = result.error ?? "Não foi possível iniciar sessão.";
      return;
    }

    // Traz o perfil e as UCs guardados no servidor (a falha não impede a entrada)
    await syncProfileFromServer().catch((err) => {
      console.error("[login] Erro ao carregar o perfil:", err);
    });

    await goto("/");
  }
</script>

<svelte:head>
  <title>Entrar · UniSync</title>
</svelte:head>

<AuthLayout
  title="Bem-vindo ao teu semestre."
  subtitle="Entra com o teu email institucional para acompanhares as tuas avaliações."
>
  <form class="login-form" onsubmit={handleSubmit} novalidate>
    <TextInput
      id="login-email"
      label="Email institucional"
      type="email"
      placeholder="ines.martins@ipvc.pt"
      helper="Utiliza a tua conta @ipvc.pt."
      autocomplete="email"
      error={emailError}
      bind:value={email}
      onblur={() => {
        emailTouched = true;
        if (errors.email && isInstitutionalEmail(email)) {
          errors = { ...errors, email: undefined };
        }
      }}
    />

    <TextInput
      id="login-password"
      label="Palavra-passe"
      type="password"
      placeholder="••••••••••••"
      autocomplete="current-password"
      error={errors.password}
      bind:value={password}
    />

    <div class="options-row">
      <Checkbox id="remember-me" label="Manter sessão iniciada" bind:checked={rememberMe} />
      <a class="recover-link" href="mailto:suporte@ipvc.pt?subject=Recuperar%20acesso%20UniSync">
        Recuperar acesso
      </a>
    </div>

    {#if submitError}
      <p class="submit-error" role="alert">{submitError}</p>
    {/if}

    <Button type="submit" fullWidth loading={isSubmitting}>
      <span aria-hidden="true">→</span>
      <span>Entrar no UniSync</span>
    </Button>
  </form>

  {#snippet footer()}
    <p class="access-note">O acesso está disponível para estudantes, delegados e docentes.</p>

    <p class="switch-auth">
      <span>Ainda não tens conta?</span>
      <a class="switch-link" href="/registo">Criar conta</a>
    </p>
  {/snippet}
</AuthLayout>

<style>
  .login-form {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .options-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
  }

  .recover-link {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    white-space: nowrap;
  }

  .recover-link:hover {
    text-decoration: underline;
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

  .access-note {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.5;
    text-align: center;
  }

  .switch-auth {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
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
</style>
