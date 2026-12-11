import { connectToChat } from "$lib/chat/live";
import { type ChatMessage, fetchUnreadCounts, markRoomRead } from "$lib/chat/service";

/** Mensagens por ler em cada conversa, partilhadas pelo menu e pela página de conversas. */
let counts = $state<Record<string, number>>({});
/** Conversa aberta no ecrã: as mensagens dela contam logo como lidas. */
let openRoom: string | null = null;
/** Última mensagem marcada como lida em cada conversa, para não repetir pedidos. */
let lastRead: Record<string, string> = {};
let messagesReceived = 0;

const total = $derived(Object.values(counts).reduce((sum, count) => sum + count, 0));

function isOnScreen(roomKey: string): boolean {
  return roomKey === openRoom && document.visibilityState === "visible";
}

async function load(): Promise<void> {
  const receivedBefore = messagesReceived;
  try {
    const loaded = await fetchUnreadCounts();
    // Chegou uma mensagem durante o pedido: a contagem pode já não estar certa
    if (messagesReceived !== receivedBefore) return load();
    counts = Object.fromEntries(Object.entries(loaded).filter(([key]) => !isOnScreen(key)));
  } catch (err) {
    console.error("[chat] Erro ao carregar mensagens por ler:", err);
  }
}

export const chatUnread = {
  get counts(): Record<string, number> {
    return counts;
  },
  get total(): number {
    return total;
  },

  /** Acompanha as mensagens novas em qualquer página. Devolve a função de limpeza. */
  connect(getCurrentUserId: () => string | null): () => void {
    const connection = connectToChat({
      onReady: () => void load(),
      onMessage: (message: ChatMessage) => {
        messagesReceived += 1;
        if (message.authorId === getCurrentUserId() || isOnScreen(message.roomKey)) return;
        counts[message.roomKey] = (counts[message.roomKey] ?? 0) + 1;
      },
    });
    return connection.close;
  },

  setOpenRoom(roomKey: string | null): void {
    openRoom = roomKey;
  },

  /** Marca a conversa aberta como lida até esta mensagem, se estiver mesmo à vista. */
  async markRead(roomKey: string, messageId: string): Promise<void> {
    if (!isOnScreen(roomKey)) return;
    delete counts[roomKey];
    if (lastRead[roomKey] === messageId) return;

    lastRead[roomKey] = messageId;
    try {
      await markRoomRead(roomKey, messageId);
    } catch (err) {
      console.error("[chat] Erro ao marcar a conversa como lida:", err);
      if (lastRead[roomKey] === messageId) delete lastRead[roomKey];
    }
  },

  reset(): void {
    counts = {};
    lastRead = {};
    openRoom = null;
  },
};
