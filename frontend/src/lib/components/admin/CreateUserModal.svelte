<script lang="ts">
  import { ROLE_OPTIONS } from "$lib/admin/users";
  import { INSTITUTIONAL_EMAIL_DOMAIN, MIN_PASSWORD_LENGTH } from "$lib/auth/constants";
  import type { UserRole } from "$lib/auth/roles";
  import UserPreviewCard from "$lib/components/admin/UserPreviewCard.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import SelectInput from "$lib/components/ui/SelectInput.svelte";
  import SplitModal from "$lib/components/ui/SplitModal.svelte";
  import TextInput from "$lib/components/ui/TextInput.svelte";

  interface Props {
    open: boolean;
    saving?: boolean;
    errorMessage?: string | null;
    onClose: () => void;
    onCreate: (input: { name: string; email: string; password: string; role: UserRole }) => void;
  }

  let { open, saving = false, errorMessage = null, onClose, onCreate }: Props = $props();

  let name = $state("");
  let email = $state("");
  let password = $state("");
  let role = $state<UserRole>("student");
  let localError = $state<string | null>(null);

  $effect(() => {
    if (open) {
      name = "";
      email = "";
      password = "";
      role = "student";
      localError = null;
    }
  });

  const displayName = $derived(name.trim() || "Novo utilizador");
  const displayEmail = $derived(email.trim() || "nome@ipvc.pt");

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    localError = null;

    if (!name.trim()) {
      localError = "Indica o nome completo do utilizador.";
      return;
    }
    if (!email.trim().toLowerCase().endsWith(INSTITUTIONAL_EMAIL_DOMAIN)) {
      localError = `O email deve terminar em ${INSTITUTIONAL_EMAIL_DOMAIN}.`;
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      localError = `A palavra-passe deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
      return;
    }

    onCreate({ name, email, password, role });
  }
</script>

<SplitModal
  {open}
  titleId="create-user-title"
  title="Criar utilizador"
  subtitle="Regista uma nova conta institucional @ipvc.pt e define o papel de acesso."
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
        d="M15 7v5M12.5 9.5h5"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </svg>
  {/snippet}

  {#snippet details()}
    <span class="pane-kicker">DETALHES DA CONTA</span>

    <TextInput
      id="admin-user-name"
      label="Nome completo"
      placeholder="Ex.: Helena Costa"
      required
      bind:value={name}
    />

    <TextInput
      id="admin-user-email"
      label="Email institucional"
      type="email"
      placeholder="nome@ipvc.pt"
      helper="Apenas endereços @ipvc.pt são permitidos."
      required
      bind:value={email}
    />

    <TextInput
      id="admin-user-password"
      label="Palavra-passe inicial"
      type="password"
      placeholder="Mínimo 8 caracteres"
      required
      bind:value={password}
    />

    <SelectInput
      id="admin-user-role"
      label="Papel na plataforma"
      bind:value={role}
      options={ROLE_OPTIONS}
    />
  {/snippet}

  {#snippet preview()}
    <span class="pane-kicker">PRÉ-VISUALIZAÇÃO DA CONTA</span>

    <UserPreviewCard name={displayName} email={displayEmail} {role} />

    {#if localError || errorMessage}
      <p class="form-error" role="alert">{localError || errorMessage}</p>
    {/if}

    <div class="modal-actions">
      <Button variant="ghost" disabled={saving} onclick={onClose}>Cancelar</Button>
      <Button type="submit" loading={saving}>
        <span aria-hidden="true">+</span>
        <span>Criar conta</span>
      </Button>
    </div>
  {/snippet}
</SplitModal>
