<script lang="ts">
  import { goto } from "$app/navigation";
  import { directChatHref } from "$lib/chat/service";
  import type { ClassMember } from "$lib/class/service";
  import NavIcon from "$lib/components/layout/NavIcon.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import { copyTextToClipboard } from "$lib/utils/clipboard";

  interface Props {
    member: ClassMember;
    /** Botões lado a lado (painel do delegado) ou empilhados (drawer). */
    layout?: "row" | "stack";
  }

  let { member, layout = "stack" }: Props = $props();

  let copiedEmail = $state(false);

  $effect(() => {
    void member.id;
    copiedEmail = false;
  });

  async function handleCopyEmail() {
    copiedEmail = await copyTextToClipboard(member.email);
    if (copiedEmail) {
      setTimeout(() => {
        copiedEmail = false;
      }, 2000);
    }
  }
</script>

<div class="actions" class:row={layout === "row"}>
  <!-- Ninguém envia mensagens a si próprio -->
  {#if !member.isCurrentUser}
    <Button
      variant={layout === "row" ? "dark" : "primary"}
      size="sm"
      fullWidth
      onclick={() => goto(directChatHref(member.id))}
    >
      <span class="icon" aria-hidden="true"><NavIcon id="conversas" /></span>
      <span>Enviar mensagem</span>
    </Button>
  {/if}
  {#if member.email}
    <Button variant="ghost" size="sm" fullWidth onclick={handleCopyEmail}>
      <svg class="icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect
          x="5.5"
          y="5.5"
          width="8"
          height="8"
          rx="1.5"
          stroke="currentColor"
          stroke-width="1.4"
        />
        <path
          d="M10.5 5.5V3.75A1.25 1.25 0 0 0 9.25 2.5H3.75A1.25 1.25 0 0 0 2.5 3.75V9.25A1.25 1.25 0 0 0 3.75 10.5H5.5"
          stroke="currentColor"
          stroke-width="1.4"
        />
      </svg>
      <span>{copiedEmail ? "Email copiado" : "Copiar email"}</span>
    </Button>
  {/if}
</div>

<style>
  .actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .actions.row {
    flex-direction: row;
  }

  .icon {
    width: 1rem;
    height: 1rem;
    display: inline-flex;
    flex-shrink: 0;
  }
</style>
