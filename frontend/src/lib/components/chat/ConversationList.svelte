<script lang="ts">
  import { formatListDate, sortByActivity } from "$lib/chat/messages";
  import type { Conversation } from "$lib/chat/service";
  import type { ChatTab } from "$lib/chat/state.svelte";
  import ConversationAvatar from "$lib/components/chat/ConversationAvatar.svelte";
  import UnreadBadge from "$lib/components/chat/UnreadBadge.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";

  interface Props {
    conversations: Conversation[];
    tab: ChatTab;
    activeKey: string | null;
    unread: Record<string, number>;
    currentUserId: string | null;
    onSelect: (key: string) => void;
  }

  let { conversations, tab, activeKey, unread, currentUserId, onSelect }: Props = $props();

  const groups = $derived.by(() => {
    const ofKind = (kind: Conversation["kind"]) =>
      sortByActivity(conversations.filter((item) => item.kind === kind));

    // Uma conversa individual sem mensagens só aparece enquanto está aberta
    const direct = ofKind("direct").filter((item) => item.lastMessage || item.key === activeKey);
    const all =
      tab === "direct"
        ? [{ title: "Mensagens diretas", items: direct }]
        : [
            { title: "Turma", items: ofKind("class") },
            { title: "Unidades curriculares", items: ofKind("unit") },
          ];
    return all.filter((group) => group.items.length > 0);
  });

  function getPreview({ kind, lastMessage }: Conversation): string {
    if (!lastMessage) return "Sem mensagens";
    if (lastMessage.authorId === currentUserId) return `Tu: ${lastMessage.content}`;
    if (kind === "direct") return lastMessage.content;
    return `${lastMessage.authorName.split(" ")[0]}: ${lastMessage.content}`;
  }
</script>

{#if groups.length === 0}
  <p class="empty">
    {#if tab === "direct"}
      Ainda não tens conversas individuais. Escolhe uma pessoa em "Nova mensagem".
    {:else}
      Ainda não tens canais. Adiciona as tuas UCs no <a href="/perfil">perfil</a> para falares com a
      turma.
    {/if}
  </p>
{/if}

{#each groups as group (group.title)}
  <section aria-label={group.title}>
    <div class="group-title"><MonoLabel as="h2">{group.title}</MonoLabel></div>
    <ul>
      {#each group.items as item (item.key)}
        {@const unreadCount = unread[item.key] ?? 0}
        <li>
          <button
            type="button"
            class="conversation"
            class:active={item.key === activeKey}
            aria-current={item.key === activeKey ? "true" : undefined}
            onclick={() => onSelect(item.key)}
          >
            <ConversationAvatar conversation={item} />
            <span class="text">
              <span class="line">
                <strong>{item.title}</strong>
                <span class="subtitle">{item.kind === "direct" ? "" : item.subtitle}</span>
                {#if item.lastMessage}
                  <time class="num" datetime={item.lastMessage.createdAt}>
                    {formatListDate(item.lastMessage.createdAt)}
                  </time>
                {/if}
              </span>
              <span class="line">
                <span class="preview" class:unread={unreadCount > 0}>{getPreview(item)}</span>
                <UnreadBadge count={unreadCount} />
              </span>
            </span>
          </button>
        </li>
      {/each}
    </ul>
  </section>
{/each}

<style>
  .empty {
    margin: 0;
    padding: var(--space-5);
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .empty a {
    color: var(--color-text);
    font-weight: 700;
    text-decoration: underline;
  }

  .group-title {
    padding: var(--space-5) var(--space-5) var(--space-2);
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .conversation {
    width: 100%;
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-5);
    border: 0;
    border-bottom: 1px solid var(--color-border-subtle);
    background-color: transparent;
    text-align: left;
    transition: background-color var(--transition-fast);
  }

  .conversation:focus-visible {
    position: relative;
    z-index: var(--z-base);
  }

  .conversation.active {
    background-color: var(--color-primary-soft);
  }

  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
  }

  .line {
    display: flex;
    align-items: baseline;
    gap: var(--space-2);
    min-width: 0;
  }

  strong {
    font-size: 0.90625rem;
    font-weight: 750;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .subtitle,
  .preview {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .subtitle {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  time {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
  }

  .preview {
    font-size: 0.8125rem;
    color: var(--color-text-muted);
  }

  .preview.unread {
    color: var(--color-text);
    font-weight: 650;
  }

  @media (hover: hover) and (pointer: fine) {
    .conversation:not(.active):hover {
      background-color: var(--color-bg-subtle);
    }
  }
</style>
