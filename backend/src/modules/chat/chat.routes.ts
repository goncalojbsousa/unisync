import { Elysia, t } from "elysia";
import { idParamsSchema } from "../../lib/http";
import { authPlugin } from "../../plugins/auth.plugin";
import { getDirectRoom, searchContacts } from "./chat.direct";
import { countUnread, markRead } from "./chat.reads";
import { listConversations, listMessages } from "./chat.service";

// leitura das conversas; o envio de mensagens e feito pelo socket.io (chat.socket.ts)
export const chatRoutes = new Elysia({ prefix: "/chat", tags: ["Conversas"] })
  .use(authPlugin)
  .get("/rooms", async ({ actor }) => ({ data: await listConversations(actor) }), {
    requireAuth: true,
    detail: { summary: "Listar conversas do utilizador (turmas, UCs e diretas)" },
  })
  .get("/unread", async ({ actor }) => ({ data: await countUnread(actor) }), {
    requireAuth: true,
    detail: { summary: "Número de mensagens por ler em cada conversa" },
  })
  .get(
    "/contacts",
    async ({ actor, query }) => ({ data: await searchContacts(actor, query.q ?? "") }),
    {
      requireAuth: true,
      query: t.Object({ q: t.Optional(t.String({ maxLength: 100 })) }),
      detail: { summary: "Pesquisar pessoas por nome ou número de aluno" },
    }
  )
  .get(
    "/contacts/:id",
    async ({ actor, params }) => ({ data: await getDirectRoom(actor, params.id) }),
    {
      requireAuth: true,
      params: idParamsSchema,
      detail: { summary: "Conversa individual com um utilizador" },
    }
  )
  .get(
    "/rooms/:key/messages",
    async ({ actor, params, query }) => ({
      data: await listMessages(actor, params.key, query.before, query.limit),
    }),
    {
      requireAuth: true,
      params: t.Object({ key: t.String({ minLength: 1 }) }),
      query: t.Object({
        before: t.Optional(t.String()),
        limit: t.Optional(t.Integer({ minimum: 1, maximum: 100 })),
      }),
      detail: { summary: "Histórico de mensagens de uma conversa" },
    }
  )
  .put(
    "/rooms/:key/read",
    async ({ actor, params, body }) => {
      await markRead(actor, params.key, body.messageId);
      return { data: { roomKey: params.key } };
    },
    {
      requireAuth: true,
      params: t.Object({ key: t.String({ minLength: 1 }) }),
      body: t.Object({ messageId: t.String({ minLength: 1 }) }),
      detail: { summary: "Marcar uma conversa como lida até uma mensagem" },
    }
  );
