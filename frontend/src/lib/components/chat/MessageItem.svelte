<script lang="ts">
  import { CHAT_ROLES, formatMessageTime } from "$lib/chat/messages";
  import type { ChatMessage } from "$lib/chat/service";
  import Avatar from "$lib/components/ui/Avatar.svelte";
  import Pill from "$lib/components/ui/Pill.svelte";

  interface Props {
    message: ChatMessage;
    /** Primeira de um grupo de mensagens seguidas do mesmo autor. */
    isFirst: boolean;
    isOwn: boolean;
    /** Nas conversas individuais não é preciso repetir quem escreve. */
    isDirect: boolean;
  }

  let { message, isFirst, isOwn, isDirect }: Props = $props();

  const role = $derived(CHAT_ROLES[message.authorRole] ?? CHAT_ROLES.student);
  const time = $derived(formatMessageTime(message.createdAt));
  const hasAuthor = $derived(!isOwn && !isDirect);
</script>

<article
  class="message"
  class:own={isOwn}
  class:first={isFirst}
  aria-label={`${isOwn ? "Tu" : message.authorName}, ${time}`}
>
  {#if hasAuthor}
    <span class="avatar" class:hidden={!isFirst} aria-hidden="true">
      {#if isFirst}
        <Avatar name={message.authorName} image={message.authorImage} />
      {/if}
    </span>
  {/if}
  <div class="body">
    {#if hasAuthor && isFirst}
      <header>
        <strong>{message.authorName}</strong>
        <Pill tone={role.tone} dot={false}>{role.label}</Pill>
      </header>
    {/if}
    <div class="bubble">
      <p>{message.content}</p>
      <time class="num" datetime={message.createdAt}>{time}</time>
    </div>
  </div>
</article>

<style>
  .message {
    display: flex;
    gap: var(--space-2);
    padding-top: 0.1875rem;
  }

  .message.first {
    padding-top: var(--space-3);
  }

  .message.own {
    justify-content: flex-end;
  }

  .avatar {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    font-size: var(--text-2xs);
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .avatar.hidden {
    height: 0;
  }

  .body {
    min-width: 0;
    max-width: min(80%, 36rem);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  .own .body {
    align-items: flex-end;
  }

  header {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-2);
    margin-bottom: var(--space-1);
  }

  strong {
    font-size: 0.8125rem;
    font-weight: 700;
  }

  /* A hora fica na mesma linha do texto quando há espaço */
  .bubble {
    max-width: 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: flex-end;
    gap: 0 var(--space-3);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-lg);
    background-color: var(--color-surface-muted);
  }

  .first .bubble {
    border-top-left-radius: var(--radius-xs);
  }

  .own .bubble {
    background-color: var(--color-primary-soft-hover);
  }

  .own.first .bubble {
    border-top-left-radius: var(--radius-lg);
    border-top-right-radius: var(--radius-xs);
  }

  p {
    margin: 0;
    min-width: 0;
    flex: 1 1 auto;
    font-size: 0.90625rem;
    color: var(--color-text);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  time {
    font-size: var(--text-2xs);
    color: var(--color-text-secondary);
  }
</style>
