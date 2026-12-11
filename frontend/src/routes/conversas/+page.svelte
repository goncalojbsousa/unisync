<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import type { UserRole } from "$lib/auth/roles";
  import { CHAT_ROLES } from "$lib/chat/messages";
  import { DIRECT_CHAT_PARAM, fetchDirectConversation } from "$lib/chat/service";
  import { type ChatTab, createChatState } from "$lib/chat/state.svelte";
  import { chatUnread } from "$lib/chat/unread.svelte";
  import ChatThread from "$lib/components/chat/ChatThread.svelte";
  import ConversationList from "$lib/components/chat/ConversationList.svelte";
  import NewDirectModal from "$lib/components/chat/NewDirectModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import FeedbackBanner from "$lib/components/ui/FeedbackBanner.svelte";
  import PageStatusState from "$lib/components/ui/PageStatusState.svelte";
  import SegmentedControl from "$lib/components/ui/SegmentedControl.svelte";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";

  const DESKTOP_QUERY = "(min-width: 960px)";

  const user = $derived(page.data.user as { id: string; name?: string; role?: UserRole } | null);
  const chat = createChatState();
  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let isNewDirectOpen = $state(false);
  let linkError = $state<string | null>(null);

  onMount(() => chat.connect());

  onMount(async () => {
    profile = loadOnboardingState();
    await chat.loadConversations();
    await openLinkedConversation();
    // Os canais vêm primeiro; quem não tem nenhum (ex.: admin) começa nas diretas
    const first = chat.conversations[0];
    if (!first || first.kind === "direct") chat.tab = "direct";
    // No computador há espaço para a lista e a conversa, por isso abre logo a primeira
    if (first && !chat.active && window.matchMedia(DESKTOP_QUERY).matches) chat.open(first.key);
  });

  /** Abre a conversa com a pessoa indicada no endereço (ver directChatHref). */
  async function openLinkedConversation() {
    const userId = page.url.searchParams.get(DIRECT_CHAT_PARAM);
    if (!userId) return;
    try {
      chat.openDirect(await fetchDirectConversation(userId));
    } catch (err) {
      console.error("[chat] Erro ao abrir a conversa indicada:", err);
      linkError = "Não foi possível abrir a conversa com esta pessoa.";
    }
  }

  const roleLabel = $derived(CHAT_ROLES[user?.role ?? "student"].label);
  const tabs = $derived([
    { value: "channels" as ChatTab, label: withUnread("Canais", "channels") },
    { value: "direct" as ChatTab, label: withUnread("Diretas", "direct") },
  ]);

  /** Marca o separador com um ponto se tiver mensagens por ler (o número está em cada conversa). */
  function withUnread(label: string, tab: ChatTab): string {
    const hasUnread = chat.conversations.some(
      (item) =>
        (item.kind === "direct") === (tab === "direct") && (chatUnread.counts[item.key] ?? 0) > 0
    );
    return hasUnread ? `${label} •` : label;
  }
</script>

<svelte:head>
  <title>Conversas · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={formatCourseHeader(profile.courseId, profile.curricularYear)}
  userName={user?.name?.trim() || profile.userName}
  userRoleLabel={`${roleLabel} · UNIPVC`}
  unitsCount={profile.units.length}
  fill
>
  <div class="chat" class:thread-open={chat.active}>
    <div class="sidebar">
      <div class="sidebar-head">
        <h1>Conversas</h1>
        <div class="controls">
          <SegmentedControl options={tabs} label="Tipo de conversa" bind:value={chat.tab} />
          <Button variant="ghost" size="sm" onclick={() => (isNewDirectOpen = true)}>
            Nova mensagem
          </Button>
        </div>
        {#if linkError}
          <FeedbackBanner tone="error" message={linkError} onDismiss={() => (linkError = null)} />
        {/if}
      </div>
      {#if chat.listState !== "ready"}
        <PageStatusState
          loading={chat.listState === "loading"}
          error={chat.listState === "error" ? "Não foi possível carregar as conversas." : null}
          loadingLabel="A carregar conversas…"
          onRetry={chat.loadConversations}
        />
      {:else}
        <ConversationList
          conversations={chat.conversations}
          tab={chat.tab}
          activeKey={chat.active?.key ?? null}
          unread={chatUnread.counts}
          currentUserId={user?.id ?? null}
          onSelect={chat.open}
        />
      {/if}
    </div>

    <div class="content">
      {#if chat.active}
        {#key chat.active.key}
          <ChatThread
            conversation={chat.active}
            messages={chat.messages}
            loadState={chat.threadState}
            hasMore={chat.hasMore}
            isLoadingOlder={chat.isLoadingOlder}
            isOnline={chat.isOnline}
            currentUserId={user?.id ?? null}
            errorMessage={chat.errorMessage}
            onBack={chat.closeThread}
            onRetry={chat.loadThread}
            onLoadOlder={chat.loadOlder}
            onDismissError={chat.dismissError}
            onSend={chat.send}
          />
        {/key}
      {:else}
        <p class="placeholder">Escolhe uma conversa para veres as mensagens.</p>
      {/if}
    </div>
  </div>
</AppShell>

<NewDirectModal
  open={isNewDirectOpen}
  onClose={() => (isNewDirectOpen = false)}
  onSelect={(contact) => {
    isNewDirectOpen = false;
    chat.openDirect(contact);
  }}
/>

<style>
  .chat {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
  }

  .sidebar {
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  /* No telemóvel mostra a lista ou a conversa aberta, nunca as duas */
  .content,
  .thread-open .sidebar {
    display: none;
  }

  .thread-open .content {
    display: block;
    min-height: 0;
  }

  .sidebar-head {
    padding: var(--space-6) var(--space-5) 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-4);
  }

  .controls {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  h1 {
    margin: 0;
    font-size: var(--text-page-title);
    line-height: 1.1;
    letter-spacing: var(--tracking-title);
    font-weight: 800;
  }

  .placeholder {
    height: 100%;
    margin: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  @media (min-width: 960px) {
    .chat {
      grid-template-columns: 23.75rem minmax(0, 1fr);
    }

    .sidebar,
    .thread-open .sidebar {
      display: block;
      border-right: 1px solid var(--color-border);
    }

    .content {
      display: block;
      min-height: 0;
    }
  }
</style>
