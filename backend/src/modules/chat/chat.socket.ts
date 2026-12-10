import { AppError, badRequest } from "../../lib/errors";
import type { RequestActor } from "../../plugins/auth.plugin";
import type { ChatAck } from "../../types/socket";
import { getSocketActor, io } from "../../ws/socket";
import { listActorRooms } from "./chat.rooms";
import { createMessage } from "./chat.service";

const SOCKET_ROOM_PREFIX = "chat:";

function socketRoom(roomKey: string): string {
  return `${SOCKET_ROOM_PREFIX}${roomKey}`;
}

// corre a acao e responde ao cliente com o resultado ou com o erro
async function reply<T>(ack: unknown, action: () => Promise<T>): Promise<void> {
  let result: ChatAck<T>;
  try {
    result = { ok: true, data: await action() };
  } catch (error) {
    if (!(error instanceof AppError)) console.error("[chat] Erro inesperado:", error);
    result = {
      ok: false,
      message: error instanceof AppError ? error.message : "Erro interno no servidor.",
    };
  }
  if (typeof ack === "function") ack(result);
}

// eventos do chat, registados uma vez no arranque do servidor
export function registerChatSocket(): void {
  io.on("connection", (socket) => {
    // a sessao e lida outra vez em cada evento, porque pode ter terminado depois da ligacao
    async function requireActor(): Promise<RequestActor> {
      const actor = await getSocketActor(socket.handshake.headers.cookie);
      if (!actor) throw new AppError(401, "UNAUTHORIZED", "Sessão inválida ou inexistente.");
      return actor;
    }

    // entra nas salas de todas as conversas de grupo a que o utilizador tem acesso
    socket.on("chat:join", (ack) =>
      reply(ack, async () => {
        const rooms = await listActorRooms(await requireActor());
        await socket.join(rooms.map((room) => socketRoom(room.key)));
        return null;
      })
    );

    // guarda a mensagem e envia-a a quem esta na sala
    socket.on("chat:send", (payload, ack) =>
      reply(ack, async () => {
        // os dados vem do cliente, por isso os tipos sao confirmados aqui
        if (typeof payload?.roomKey !== "string" || typeof payload.content !== "string") {
          throw badRequest("VALIDATION_ERROR", "Dados de entrada inválidos.");
        }
        const { message, participantIds } = await createMessage(
          await requireActor(),
          payload.roomKey,
          payload.content
        );
        // as conversas individuais usam a sala pessoal de cada participante (user:id)
        const target = participantIds
          ? participantIds.map((id) => `user:${id}`)
          : socketRoom(message.roomKey);
        io.to(target).emit("chat:message", message);
        return message;
      })
    );
  });
}

// depois de mudar as inscricoes, tira o utilizador das salas a que deixou de ter acesso
export async function leaveRevokedRooms(actor: RequestActor): Promise<void> {
  const [rooms, sockets] = await Promise.all([
    listActorRooms(actor),
    io.in(`user:${actor.id}`).fetchSockets(),
  ]);
  const allowed = new Set(rooms.map((room) => socketRoom(room.key)));

  for (const socket of sockets) {
    for (const name of socket.rooms) {
      if (name.startsWith(SOCKET_ROOM_PREFIX) && !allowed.has(name)) socket.leave(name);
    }
  }
}
