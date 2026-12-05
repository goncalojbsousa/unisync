import { Elysia, t } from "elysia";
import { authPlugin } from "../../plugins/auth.plugin";
import {
  addElectionCandidate,
  closeElection,
  createElection,
  listElections,
  voteInElection,
} from "./elections.service";

export const electionsRoutes = new Elysia({
  prefix: "/elections",
  tags: ["Eleições"],
})
  .use(authPlugin)
  .get("/", async ({ actor }) => ({ data: await listElections(actor) }), {
    requireAuth: true,
    detail: { summary: "Listar eleições de delegado no semestre ativo" },
  })
  .post(
    "/",
    async ({ actor, body, set }) => {
      set.status = 201;
      return { data: await createElection(body, actor) };
    },
    {
      requireRoles: ["admin", "teacher"],
      body: t.Object({
        courseCode: t.String({ minLength: 1 }),
        curricularYear: t.Number({ minimum: 1, maximum: 5 }),
        deadlineDate: t.String({ minLength: 1 }),
        deadlineTime: t.String({ minLength: 1 }),
        candidates: t.Array(
          t.Object({
            userId: t.String({ minLength: 1 }),
            name: t.String({ minLength: 1 }),
            studentNumber: t.String(),
            pitch: t.String(),
          })
        ),
      }),
      detail: { summary: "Abrir nova eleição do delegado de turma" },
    }
  )
  .post(
    "/:id/candidates",
    async ({ actor, params, body }) => ({
      data: await addElectionCandidate(params.id, body, actor),
    }),
    {
      requireAuth: true,
      body: t.Object({
        userId: t.Optional(t.String()),
        name: t.Optional(t.String()),
        studentNumber: t.Optional(t.String()),
        pitch: t.String({ minLength: 1, maxLength: 240 }),
      }),
      detail: { summary: "Registar candidato numa eleição aberta" },
    }
  )
  .put(
    "/:id/vote",
    async ({ actor, params, body }) => ({
      data: await voteInElection(params.id, body.candidateUserId, actor),
    }),
    {
      requireAuth: true,
      body: t.Object({
        candidateUserId: t.String({ minLength: 1 }),
      }),
      detail: { summary: "Submeter ou alterar voto na eleição" },
    }
  )
  .post(
    "/:id/close",
    async ({ actor, params }) => ({
      data: await closeElection(params.id, actor),
    }),
    {
      requireRoles: ["admin", "teacher"],
      detail: { summary: "Encerrar eleição e atribuir papel de delegado ao vencedor" },
    }
  );
