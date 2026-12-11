import { io, type Socket } from "socket.io-client";
import type { ChatMessage } from "$lib/chat/service";
import { API_URL } from "$lib/config";

const ACK_TIMEOUT_MS = 8000;

/** Resposta do servidor a cada evento do chat. */
type ChatAck<T> = { ok: true; data: T } | { ok: false; message: string };

export interface ChatConnectionHandlers {
  /** O utilizador já está nas salas (na primeira ligação e em cada religação). */
  onReady?: () => void;
  onOffline?: () => void;
  onMessage: (message: ChatMessage) => void;
}

export interface ChatConnection {
  send: (roomKey: string, content: string) => Promise<ChatMessage>;
  close: () => void;
}

// O menu e a página de conversas usam a mesma ligação
let sharedSocket: Socket | null = null;
const subscribers = new Set<ChatConnectionHandlers>();

async function request<T>(socket: Socket, event: string, ...args: unknown[]): Promise<T> {
  let result: ChatAck<T>;
  try {
    result = await socket.timeout(ACK_TIMEOUT_MS).emitWithAck(event, ...args);
  } catch {
    throw new Error("O servidor não respondeu. Verifica a ligação e tenta novamente.");
  }
  if (!result.ok) throw new Error(result.message);
  return result.data;
}

/** Entra nas salas do utilizador e avisa quem está à espera. */
async function joinRooms(socket: Socket, waiting: () => Iterable<ChatConnectionHandlers>) {
  try {
    await request<null>(socket, "chat:join");
    for (const handlers of waiting()) {
      if (subscribers.has(handlers)) handlers.onReady?.();
    }
  } catch (err) {
    console.error("[chat] Erro ao entrar nas conversas:", err);
    // Volta a ligar para tentar entrar nas salas outra vez
    if (socket.active) socket.disconnect().connect();
  }
}

function openSocket(): Socket {
  const socket = io(API_URL, { path: "/socket.io/", withCredentials: true });
  const notifyOffline = () => {
    for (const handlers of subscribers) handlers.onOffline?.();
  };

  socket.on("connect", () => void joinRooms(socket, () => subscribers));
  socket.on("disconnect", notifyOffline);
  socket.on("connect_error", notifyOffline);
  socket.on("chat:message", (message: ChatMessage) => {
    for (const handlers of subscribers) handlers.onMessage(message);
  });
  return socket;
}

/** Liga ao Socket.IO (cookie de sessão Better Auth) e entra nas salas do utilizador. */
export function connectToChat(handlers: ChatConnectionHandlers): ChatConnection {
  subscribers.add(handlers);
  if (!sharedSocket) {
    sharedSocket = openSocket();
  } else if (sharedSocket.connected) {
    // Entra outra vez nas salas, porque as inscrições podem ter mudado desde a ligação
    void joinRooms(sharedSocket, () => [handlers]);
  }
  const socket = sharedSocket;

  return {
    send: (roomKey, content) => request<ChatMessage>(socket, "chat:send", { roomKey, content }),
    close: () => {
      subscribers.delete(handlers);
      if (subscribers.size > 0 || sharedSocket !== socket) return;
      socket.off();
      socket.disconnect();
      sharedSocket = null;
    },
  };
}
