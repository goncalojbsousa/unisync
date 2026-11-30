<script lang="ts">
  import { ROLE_OPTIONS } from "$lib/admin/users";
  import type { UserRole } from "$lib/auth/roles";
  import Button from "$lib/components/ui/Button.svelte";
  import DialogModal from "$lib/components/ui/DialogModal.svelte";
  import SelectInput from "$lib/components/ui/SelectInput.svelte";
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

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    localError = null;

    if (!name.trim()) {
      localError = "Indica o nome completo do utilizador.";
      return;
    }
    if (!email.trim().toLowerCase().endsWith("@ipvc.pt")) {
      localError = "O email deve terminar em @ipvc.pt.";
      return;
    }
    if (password.length < 8) {
      localError = "A palavra-passe deve ter pelo menos 8 caracteres.";
      return;
    }

    onCreate({ name, email, password, role });
  }
</script>

<DialogModal
  {open}
  kicker="ADMINISTRAÇÃO"
  title="Criar utilizador"
  titleId="create-user-title"
  maxWidth="29rem"
  {onClose}
>
  <form class="modal-form" onsubmit={handleSubmit} novalidate>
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

    {#if localError || errorMessage}
      <p class="form-error" role="alert">{localError || errorMessage}</p>
    {/if}

    <footer class="modal-footer">
      <Button variant="ghost" size="sm" disabled={saving} onclick={onClose}>Cancelar</Button>
      <Button type="submit" size="sm" loading={saving}>Criar conta</Button>
    </footer>
  </form>
</DialogModal>

<style>
  .modal-form {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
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

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-border-subtle);
  }
</style>
