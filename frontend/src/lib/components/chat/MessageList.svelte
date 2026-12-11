<script lang="ts">
  import { tick } from "svelte";
  import { buildMessageRows } from "$lib/chat/messages";
  import type { ChatMessage } from "$lib/chat/service";
  import MessageItem from "$lib/components/chat/MessageItem.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";

  interface Props {
    messages: ChatMessage[];
    hasMore: boolean;
    isLoadingOlder: boolean;
    currentUserId: string | null;
    isDirect: boolean;
    onLoadOlder: () => void;
  }

  let { messages, hasMore, isLoadingOlder, currentUserId, isDirect, onLoadOlder }: Props = $props();

  /** Distância ao fundo (px) até à qual uma mensagem nova faz descer a lista. */
  const STICK_THRESHOLD = 120;

  let listEl = $state<HTMLDivElement | null>(null);
  let firstId: string | undefined;
  let lastId: string | undefined;

  const rows = $derived(buildMessageRows(messages));

  // Corre antes de o DOM mudar, para comparar a posição da lista antes e depois
  $effect.pre(() => {
    const first = messages[0];
    const last = messages.at(-1);
    const isInitial = lastId === undefined;
    const hasOlder = !isInitial && first?.id !== firstId && last?.id === lastId;
    const hasNewer = last?.id !== lastId;
    firstId = first?.id;
    lastId = last?.id;

    const heightBefore = listEl?.scrollHeight ?? 0;
    const topBefore = listEl?.scrollTop ?? 0;
    const isNearBottom = heightBefore - topBefore - (listEl?.clientHeight ?? 0) < STICK_THRESHOLD;
    const isOwn = last?.authorId === currentUserId;

    void tick().then(() => {
      if (!listEl) return;
      if (hasOlder) {
        // Mantém no ecrã as mensagens que o utilizador estava a ler
        listEl.scrollTop = topBefore + listEl.scrollHeight - heightBefore;
      } else if (isInitial || (hasNewer && (isNearBottom || isOwn))) {
        listEl.scrollTop = listEl.scrollHeight;
      }
    });
  });
</script>

<div class="list" role="log" aria-label="Mensagens" bind:this={listEl}>
  {#if hasMore}
    <div class="older">
      <Button variant="ghost" size="sm" loading={isLoadingOlder} onclick={onLoadOlder}>
        Carregar mensagens anteriores
      </Button>
    </div>
  {/if}

  {#each rows as row (row.message.id)}
    {#if row.dayLabel}
      <div class="day"><MonoLabel>{row.dayLabel}</MonoLabel></div>
    {/if}
    <MessageItem
      message={row.message}
      isFirst={row.isFirst}
      {isDirect}
      isOwn={row.message.authorId === currentUserId}
    />
  {:else}
    <div class="empty">
      <strong>Ainda não há mensagens</strong>
      <span>Escreve a primeira mensagem desta conversa.</span>
    </div>
  {/each}
</div>

<style>
  .list {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    overflow-anchor: none;
    padding: var(--space-2) var(--space-5) var(--space-5);
  }

  .list:focus-visible {
    box-shadow: inset 0 0 0 2px var(--color-primary);
  }

  .older {
    display: flex;
    justify-content: center;
    padding-top: var(--space-3);
  }

  .day {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding-top: var(--space-5);
  }

  .day::before,
  .day::after {
    content: "";
    flex: 1;
    height: 1px;
    background-color: var(--color-border-subtle);
  }

  .empty {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-1);
    text-align: center;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .empty strong {
    color: var(--color-text);
  }

  @media (min-width: 960px) {
    .list {
      padding-inline: var(--space-8);
    }
  }
</style>
