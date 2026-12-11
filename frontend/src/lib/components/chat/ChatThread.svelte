<script lang="ts">
  import type { ChatMessage, Conversation } from "$lib/chat/service";
  import ConversationAvatar from "$lib/components/chat/ConversationAvatar.svelte";
  import MessageComposer from "$lib/components/chat/MessageComposer.svelte";
  import MessageList from "$lib/components/chat/MessageList.svelte";
  import FeedbackBanner from "$lib/components/ui/FeedbackBanner.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import PageStatusState from "$lib/components/ui/PageStatusState.svelte";

  interface Props {
    conversation: Conversation;
    messages: ChatMessage[];
    loadState: "loading" | "ready" | "error";
    hasMore: boolean;
    isLoadingOlder: boolean;
    isOnline: boolean;
    currentUserId: string | null;
    errorMessage: string | null;
    onBack: () => void;
    onRetry: () => void;
    onLoadOlder: () => void;
    onDismissError: () => void;
    onSend: (content: string) => Promise<boolean>;
  }

  let {
    conversation,
    messages,
    loadState,
    hasMore,
    isLoadingOlder,
    isOnline,
    currentUserId,
    errorMessage,
    onBack,
    onRetry,
    onLoadOlder,
    onDismissError,
    onSend,
  }: Props = $props();
</script>

<section class="thread" aria-label={`Conversa ${conversation.title}`}>
  <header>
    <button type="button" class="back" aria-label="Voltar às conversas" onclick={onBack}>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M10 3.5L5.5 8L10 12.5"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
    <ConversationAvatar {conversation} />
    <div class="identity">
      <h2>{conversation.title}</h2>
      <p>{conversation.subtitle}</p>
    </div>
    <span role="status">
      <MonoLabel tone={isOnline ? "calm" : "muted"} dot>
        {isOnline ? "Em direto" : "A ligar…"}
      </MonoLabel>
    </span>
  </header>

  {#if loadState === "ready"}
    <MessageList
      {messages}
      {hasMore}
      {isLoadingOlder}
      {currentUserId}
      isDirect={conversation.kind === "direct"}
      {onLoadOlder}
    />
  {:else}
    <div class="status">
      <PageStatusState
        loading={loadState === "loading"}
        error={loadState === "error" ? "Não foi possível carregar as mensagens." : null}
        loadingLabel="A carregar mensagens…"
        {onRetry}
      />
    </div>
  {/if}

  {#if errorMessage}
    <div class="banner">
      <FeedbackBanner tone="error" message={errorMessage} onDismiss={onDismissError} />
    </div>
  {/if}

  <MessageComposer roomTitle={conversation.title} {isOnline} {onSend} />
</section>

<style>
  .thread {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    height: 100%;
  }

  header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-5);
    border-bottom: 1px solid var(--color-border);
  }

  .back {
    width: 2.75rem;
    height: 2.75rem;
    margin-left: calc(var(--space-3) * -1);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: var(--radius-md);
    background-color: transparent;
    flex-shrink: 0;
  }

  .back svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .identity {
    flex: 1;
    min-width: 0;
  }

  h2 {
    margin: 0;
    font-size: 1.0625rem;
    font-weight: 750;
    letter-spacing: -0.015em;
  }

  .identity p {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .status {
    flex: 1;
  }

  .banner {
    padding: 0 var(--space-5) var(--space-3);
  }

  @media (min-width: 960px) {
    header {
      padding: var(--space-4) var(--space-8);
    }

    .back {
      display: none;
    }

    .banner {
      padding-inline: var(--space-8);
    }
  }
</style>
