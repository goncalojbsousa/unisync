import { Server as BunEngine } from "@socket.io/bun-engine";
import { type DefaultEventsMap, Server as SocketIOServer } from "socket.io";
import { env } from "../config/env";
import { getAuthSession, type RequestActor } from "../plugins/auth.plugin";
import type { ClientToServerEvents, ServerToClientEvents, SocketData } from "../types/socket";

// servidor socket.io, usado para enviar atualizacoes em tempo real (votos, notificacoes e chat)
export const io = new SocketIOServer<
  ClientToServerEvents,
  ServerToClientEvents,
  DefaultEventsMap,
  SocketData
>();

// motor que liga o socket.io ao servidor http do bun
// o cookie de sessao so e enviado porque credentials esta ativo
export const socketEngine = new BunEngine({
  path: "/socket.io/",
  cors: {
    origin: env.webOrigin,
    credentials: true,
  },
});

io.bind(socketEngine);

// le o cookie da ligacao e devolve o utilizador da sessao, ou null se nao houver sessao valida
export async function getSocketActor(cookie = ""): Promise<RequestActor | null> {
  const session = await getAuthSession(new Headers({ cookie }));
  return session?.actor ?? null;
}

// antes de aceitar a ligacao le o cookie e valida a sessao no better auth
// sem sessao valida a ligacao e recusada
io.use(async (socket, next) => {
  try {
    const actor = await getSocketActor(socket.handshake.headers.cookie);
    if (!actor) {
      return next(new Error("UNAUTHORIZED"));
    }
    socket.data.userId = actor.id;
    next();
  } catch {
    next(new Error("UNAUTHORIZED"));
  }
});

// cada utilizador entra numa sala propria (user:id) para mensagens so para ele
io.on("connection", (socket) => {
  socket.join(`user:${socket.data.userId}`);
});
