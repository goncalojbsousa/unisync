<script lang="ts">
  import { MAX_MESSAGE_LENGTH } from "$lib/chat/service";
  import Button from "$lib/components/ui/Button.svelte";

  interface Props {
    roomTitle: string;
    isOnline: boolean;
    /** Devolve false se o envio falhar (o texto escrito é mantido). */
    onSend: (content: string) => Promise<boolean>;
  }

  let { roomTitle, isOnline, onSend }: Props = $props();

  let content = $state("");
  let isSending = $state(false);

  const canSend = $derived(isOnline && !isSending && content.trim().length > 0);

  async function submit() {
    if (!canSend) return;
    const sent = content;
    isSending = true;
    const succeeded = await onSend(sent);
    isSending = false;
    // Não apaga o que tenha sido escrito durante o envio
    if (succeeded && content === sent) content = "";
  }

  // Enter envia, Shift+Enter muda de linha
  function handleKeydown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    void submit();
  }
</script>

<form
  class="composer"
  onsubmit={(event) => {
    event.preventDefault();
    void submit();
  }}
>
  <textarea
    rows="1"
    aria-label={`Mensagem para ${roomTitle}`}
    placeholder={`Mensagem para ${roomTitle}`}
    maxlength={MAX_MESSAGE_LENGTH}
    bind:value={content}
    onkeydown={handleKeydown}
  ></textarea>
  <Button type="submit" size="lg" disabled={!canSend}>Enviar</Button>
</form>

<style>
  .composer {
    display: flex;
    align-items: flex-end;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-5);
    border-top: 1px solid var(--color-border);
    background-color: var(--color-surface);
  }

  textarea {
    flex: 1;
    min-width: 0;
    min-height: 2.875rem;
    max-height: 9rem;
    padding: 0.6875rem 0.875rem;
    resize: none;
    field-sizing: content;
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
    /* 16px: evita o zoom automático do iOS ao focar */
    font-size: var(--text-base);
    line-height: 1.4;
    outline: none;
    transition: border-color var(--transition-fast);
  }

  textarea::placeholder {
    color: var(--color-text-muted);
  }

  textarea:focus {
    border-color: var(--color-border-focus);
    box-shadow: none;
  }

  @media (min-width: 960px) {
    .composer {
      padding: var(--space-4) var(--space-8) var(--space-5);
    }

    textarea {
      font-size: 0.90625rem;
    }
  }
</style>
