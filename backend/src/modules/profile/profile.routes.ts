import { Elysia, t } from "elysia";
import { apiError } from "../../lib/http";
import { authPlugin } from "../../plugins/auth.plugin";
import { leaveRevokedRooms } from "../chat/chat.socket";
import {
  getUserNotificationPrefs,
  updateUserNotificationPrefs,
} from "../notifications/notifications.prefs";
import { listMyEnrollments, replaceMyEnrollments } from "./profile.service";

// rotas do perfil do utilizador autenticado
// os dados pessoais (nome, numero de aluno, curso, ano) mudam-se com o updateUser do better auth
// aqui ficam so as inscricoes nas ucs
export const profileRoutes = new Elysia({ prefix: "/me", tags: ["Perfil"] })
  .use(authPlugin)
  .get("/", ({ user }) => ({ data: user }), {
    requireAuth: true,
    detail: { summary: "Utilizador autenticado atual" },
  })
  .get("/enrollments", async ({ actor }) => ({ data: await listMyEnrollments(actor.id) }), {
    requireAuth: true,
    detail: { summary: "UCs e turmas do utilizador no semestre ativo" },
  })
  .put(
    "/enrollments",
    async ({ actor, body, status }) => {
      const data = await replaceMyEnrollments(actor.id, body.units);
      if (!data) {
        return status(400, apiError("INVALID_ENROLLMENT", "UC ou turma inválida."));
      }
      await leaveRevokedRooms(actor);
      return { data };
    },
    {
      requireAuth: true,
      body: t.Object({
        units: t.Array(
          t.Object({
            courseCode: t.String({ minLength: 1 }),
            acronym: t.String({ minLength: 1 }),
            className: t.String({ minLength: 1 }),
            isRetake: t.Boolean(),
          })
        ),
      }),
      detail: { summary: "Substituir as UCs e turmas do utilizador" },
    }
  )
  .get(
    "/notification-preferences",
    async ({ actor }) => ({ data: await getUserNotificationPrefs(actor.id) }),
    {
      requireAuth: true,
      detail: { summary: "Preferências de notificações do utilizador" },
    }
  )
  .put(
    "/notification-preferences",
    async ({ actor, body }) => ({
      data: await updateUserNotificationPrefs(actor.id, body),
    }),
    {
      requireAuth: true,
      body: t.Object({
        newAssessments: t.Optional(t.Boolean()),
        classVotes: t.Optional(t.Boolean()),
        heavyWeeks: t.Optional(t.Boolean()),
      }),
      detail: { summary: "Atualizar preferências de notificações do utilizador" },
    }
  );
