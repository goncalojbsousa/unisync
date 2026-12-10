import { Server as BunEngine } from "@socket.io/bun-engine";
import { Server as SocketIOServer } from "socket.io";
import { env } from "../config/env";
import { auth } from "../lib/auth";
import type { RequestActor } from "../plugins/auth.plugin";
import type {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from "../types/socket";

// servidor socket.io, usado para enviar atualizacoes em tempo real (votos, notificacoes e chat)
export const io = new SocketIOServer<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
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
  const session = await auth.api.getSession({ headers: new Headers({ cookie }) });
  if (!session) return null;
  return {
    id: session.user.id,
    name: session.user.name || "Estudante",
    role: session.user.role ?? "student",
  };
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

  // evento de teste para verificar se a ligacao esta viva
  socket.on("system:ping", () => {
    socket.emit("system:pong", {
      timestamp: new Date().toISOString(),
    });
  });
});
