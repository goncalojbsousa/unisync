import { Elysia, t } from "elysia";
import { authPlugin } from "../../plugins/auth.plugin";
import {
  listMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "./notifications.service";

export const notificationsRoutes = new Elysia({
  prefix: "/notifications",
  tags: ["Notificações"],
})
  .use(authPlugin)
  .get(
    "/",
    async ({ actor, query }) => ({
      data: await listMyNotifications(actor.id, query.limit),
    }),
    {
      requireAuth: true,
      query: t.Object({
        limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
      }),
      detail: { summary: "Listar notificações do utilizador autenticado" },
    }
  )
  .patch(
    "/:id/read",
    async ({ actor, params }) => ({
      data: await markNotificationRead(actor.id, params.id),
    }),
    {
      requireAuth: true,
      detail: { summary: "Marcar uma notificação como lida" },
    }
  )
  .post(
    "/read-all",
    async ({ actor }) => ({
      data: await markAllNotificationsRead(actor.id),
    }),
    {
      requireAuth: true,
      detail: { summary: "Marcar todas as notificações como lidas" },
    }
  );
