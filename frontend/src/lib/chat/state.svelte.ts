import { type ChatConnection, connectToChat } from "$lib/chat/live";
import { mergeLatestPage } from "$lib/chat/messages";
import {
  type ChatMessage,
  type Conversation,
  fetchConversations,
  fetchMessages,
} from "$lib/chat/service";
import { chatUnread } from "$lib/chat/unread.svelte";

type LoadState = "loading" | "ready" | "error";

/** Separadores da lista: salas de grupo (turma e UCs) e conversas individuais. */
export type ChatTab = "channels" | "direct";

/** Estado da página de conversas: lista, conversa aberta e ligação em tempo real. */
export function createChatState() {
  let tab = $state<ChatTab>("channels");
  let conversations = $state<Conversation[]>([]);
  let listState = $state<LoadState>("loading");
  let activeKey = $state<string | null>(null);
  let messages = $state<ChatMessage[]>([]);
  let hasMore = $state(false);
  let threadState = $state<LoadState>("loading");
  let isLoadingOlder = $state(false);
  let isOnline = $state(false);
  let errorMessage = $state<string | null>(null);

  let connection: ChatConnection | null = null;

  const active = $derived(conversations.find((item) => item.key === activeKey) ?? null);

  /** A conversa aberta fica lida até à última mensagem que está no ecrã. */
  function markActiveRead() {
    const last = messages.at(-1);
    if (activeKey && last) void chatUnread.markRead(activeKey, last.id);
  }

  async function loadConversations() {
    if (conversations.length === 0) listState = "loading";
    try {
      const loaded = await fetchConversations();
      // Uma conversa individual acabada de abrir só existe no servidor depois da primeira mensagem
      const isDraftOpen =
        active?.kind === "direct" && !loaded.some((item) => item.key === activeKey);
      conversations = active && isDraftOpen ? [...loaded, active] : loaded;
      listState = "ready";
    } catch (err) {
      console.error("[chat] Erro ao carregar conversas:", err);
      if (conversations.length === 0) listState = "error";
    }
  }

  /** Carrega as mensagens mais recentes da conversa aberta. */
  async function loadThread() {
    const key = activeKey;
    if (!key) return;
    if (messages.length === 0) threadState = "loading";
    try {
      const page = await fetchMessages(key);
      // O utilizador pode ter mudado de conversa durante o pedido
      if (key !== activeKey) return;
      messages = mergeLatestPage(page, messages);
      hasMore = page.hasMore;
      threadState = "ready";
      markActiveRead();
    } catch (err) {
      console.error("[chat] Erro ao carregar mensagens:", err);
      if (key === activeKey && messages.length === 0) threadState = "error";
    }
  }

  async function loadOlder() {
    const key = activeKey;
    const oldest = messages[0];
    if (!key || !oldest || isLoadingOlder) return;
    isLoadingOlder = true;
    errorMessage = null;
    try {
      const page = await fetchMessages(key, oldest.id);
      // Ignora a página se entretanto a conversa mudou ou foi recarregada
      if (key !== activeKey || messages[0]?.id !== oldest.id) return;
      messages = [...page.items, ...messages];
      hasMore = page.hasMore;
    } catch (err) {
      console.error("[chat] Erro ao carregar mensagens anteriores:", err);
      if (key === activeKey) {
        errorMessage = "Não foi possível carregar as mensagens anteriores.";
      }
    } finally {
      isLoadingOlder = false;
    }
  }

  /** Mensagem nova, recebida pela sala ou pela confirmação do próprio envio. */
  function receive(message: ChatMessage) {
    const conversation = conversations.find((item) => item.key === message.roomKey);

    conversations = conversations.map((item) =>
      item.key === message.roomKey ? { ...item, lastMessage: message } : item
    );

    // Primeira mensagem de alguém: a conversa ainda não está na lista
    if (!conversation) void loadConversations();

    if (message.roomKey !== activeKey || messages.some((item) => item.id === message.id)) return;
    messages = [...messages, message];
    markActiveRead();
  }

  function open(key: string) {
    if (key === activeKey) return;
    activeKey = key;
    messages = [];
    hasMore = false;
    errorMessage = null;
    chatUnread.setOpenRoom(key);
    void loadThread();
  }

  /** Abre a conversa com uma pessoa, criando-a na lista se ainda não existir. */
  function openDirect(contact: Conversation) {
    if (!conversations.some((item) => item.key === contact.key)) {
      conversations = [...conversations, contact];
    }
    tab = "direct";
    open(contact.key);
  }

  function closeThread() {
    activeKey = null;
    chatUnread.setOpenRoom(null);
    messages = [];
    errorMessage = null;
  }

  /** Envia para a conversa aberta. Devolve false se falhar, para manter o texto escrito. */
  async function send(content: string): Promise<boolean> {
    const key = activeKey;
    if (!connection || !key) return false;
    errorMessage = null;
    try {
      receive(await connection.send(key, content));
      return true;
    } catch (err) {
      if (key === activeKey) {
        errorMessage = err instanceof Error ? err.message : "Não foi possível enviar a mensagem.";
      }
      return false;
    }
  }

  /** Abre a ligação em tempo real e devolve a função de limpeza. */
  function connect(): () => void {
    connection = connectToChat({
      onReady: () => {
        isOnline = true;
        // Recupera o que possa ter chegado antes de entrar nas salas
        void loadConversations();
        void loadThread();
      },
      onOffline: () => {
        isOnline = false;
      },
      onMessage: receive,
    });
    // Ao voltar a esta janela, o que chegou entretanto fica à vista
    document.addEventListener("visibilitychange", markActiveRead);

    return () => {
      document.removeEventListener("visibilitychange", markActiveRead);
      chatUnread.setOpenRoom(null);
      connection?.close();
      connection = null;
    };
  }

  return {
    get tab() {
      return tab;
    },
    set tab(value: ChatTab) {
      tab = value;
    },
    get conversations() {
      return conversations;
    },
    get listState() {
      return listState;
    },
    get active() {
      return active;
    },
    get messages() {
      return messages;
    },
    get hasMore() {
      return hasMore;
    },
    get threadState() {
      return threadState;
    },
    get isLoadingOlder() {
      return isLoadingOlder;
    },
    get isOnline() {
      return isOnline;
    },
    get errorMessage() {
      return errorMessage;
    },
    dismissError() {
      errorMessage = null;
    },
    connect,
    loadConversations,
    loadThread,
    loadOlder,
    open,
    openDirect,
    closeThread,
    send,
  };
}
