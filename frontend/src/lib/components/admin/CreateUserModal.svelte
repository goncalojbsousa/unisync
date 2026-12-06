<script lang="ts">
  import { ROLE_OPTIONS } from "$lib/admin/users";
  import type { UserRole } from "$lib/auth/roles";
  import Button from "$lib/components/ui/Button.svelte";
  import SelectInput from "$lib/components/ui/SelectInput.svelte";
  import SplitModal from "$lib/components/ui/SplitModal.svelte";
  import TextInput from "$lib/components/ui/TextInput.svelte";
  import { getUserInitials } from "$lib/onboarding/catalog";

  interface Props {
    open: boolean;
    saving?: boolean;
    errorMessage?: string | null;
    onClose: () => void;
    onCreate: (input: { name: string; email: string; password: string; role: UserRole }) => void;
  }

  const ROLE_SUMMARY: Record<UserRole, { label: string; description: string }> = {
    student: {
      label: "Estudante",
      description: "Acesso ao calendário pessoal, avaliações da turma e votação em propostas.",
    },
    delegate: {
      label: "Delegado",
      description: "Pode abrir votações de alteração de datas e moderar propostas da turma.",
    },
    teacher: {
      label: "Docente",
      description: "Acesso à vista docente para comparar semanas e confirmar avaliações oficiais.",
    },
    admin: {
      label: "Administrador",
      description: "Controlo total sobre utilizadores, papéis e avaliações da plataforma.",
    },
  };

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
  const initials = $derived(getUserInitials(displayName));
  const roleInfo = $derived(ROLE_SUMMARY[role] ?? ROLE_SUMMARY.student);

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

    <div class="preview-card">
      <div class="preview-user">
        <span class="preview-avatar" aria-hidden="true">{initials}</span>
        <div class="preview-identity">
          <strong class="preview-name">{displayName}</strong>
          <span class="preview-email">{displayEmail}</span>
        </div>
      </div>

      <div class="preview-meta">
        <span class="preview-role">{roleInfo.label}</span>
        <span class="preview-status">
          <span class="status-dot" aria-hidden="true"></span>
          Ativo
        </span>
      </div>

      <p class="preview-desc">{roleInfo.description}</p>
    </div>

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

<style>
  .pane-kicker {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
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

  .preview-name {
    font-size: var(--text-sm);
    font-weight: 750;
    color: var(--color-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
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
</style>
