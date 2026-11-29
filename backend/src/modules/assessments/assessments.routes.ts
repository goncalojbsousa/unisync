import { Elysia, t } from "elysia";
import { DATE_PATTERN, OPTIONAL_TIME_PATTERN } from "../../lib/date";
import { apiError } from "../../lib/http";
import { authPlugin, hasRole } from "../../plugins/auth.plugin";
import {
  confirmAssessment,
  contestAssessment,
  createAssessment,
  deleteAssessment,
  findAssessment,
  listAssessments,
  markAssessmentOfficial,
  updateAssessment,
} from "./assessments.service";

// rotas das avaliacoes, todas precisam de sessao (requireAuth)
// as verificacoes de papel estao em cada rota e respondem 403
export const assessmentsRoutes = new Elysia({ prefix: "/assessments" })
  .use(authPlugin)
  // avaliacoes que o utilizador pode ver (filtradas pelas inscricoes)
  .get(
    "/",
    async ({ actor }) => {
      const data = await listAssessments(actor);
      return { data };
    },
    {
      requireAuth: true,
      detail: {
        tags: ["Avaliações"],
        summary: "Listar avaliações do semestre ativo",
      },
    }
  )
  // qualquer utilizador autenticado pode registar uma avaliacao
  // responde 400 se a uc ou a turma nao existirem
  .post(
    "/",
    async ({ body, actor, set, status }) => {
      const created = await createAssessment(body, actor);
      if (!created) {
        return status(400, apiError("INVALID_UNIT", "UC ou turma inválida."));
      }
      set.status = 201;
      return { data: created };
    },
    {
      requireAuth: true,
      body: t.Object({
        unitId: t.String({ minLength: 3 }),
        type: t.Union([
          t.Literal("Teste escrito"),
          t.Literal("Teste prático"),
          t.Literal("Mini-teste"),
          t.Literal("Entrega de projeto"),
          t.Literal("Apresentação"),
          t.Literal("Exame"),
        ]),
        title: t.Optional(t.String()),
        classScope: t.String({ minLength: 1 }),
        date: t.String({ pattern: DATE_PATTERN }),
        time: t.Optional(t.String({ pattern: OPTIONAL_TIME_PATTERN })),
        weight: t.Number({ minimum: 1, maximum: 100 }),
        sourceKind: t.Union([t.Literal("moodle"), t.Literal("photo"), t.Literal("class")]),
        sourceValue: t.String({ minLength: 1 }),
      }),
      detail: {
        tags: ["Avaliações"],
        summary: "Criar nova avaliação no MongoDB",
      },
    }
  )
  // confirmar que a data esta certa
  .post(
    "/:id/confirm",
    async ({ params, actor, status }) => {
      const updated = await confirmAssessment(params.id, actor);
      if (!updated) {
        return status(404, apiError("NOT_FOUND", "Avaliação não encontrada."));
      }
      return { data: updated };
    },
    {
      requireAuth: true,
      params: t.Object({ id: t.String() }),
      detail: {
        tags: ["Avaliações"],
        summary: "Confirmar data de uma avaliação",
      },
    }
  )
  // contestar a data, com um motivo opcional
  .post(
    "/:id/contest",
    async ({ params, body, actor, status }) => {
      const updated = await contestAssessment(params.id, actor, body?.reason);
      if (!updated) {
        return status(404, apiError("NOT_FOUND", "Avaliação não encontrada."));
      }
      return { data: updated };
    },
    {
      requireAuth: true,
      params: t.Object({ id: t.String() }),
      body: t.Optional(
        t.Object({
          reason: t.Optional(t.String()),
        })
      ),
      detail: {
        tags: ["Avaliações"],
        summary: "Contestar data de uma avaliação",
      },
    }
  )
  // so docentes e admin podem marcar uma data como oficial (com data/hora opcionais)
  .post(
    "/:id/official",
    async ({ params, body, actor, status }) => {
      if (!hasRole(actor, "teacher", "admin")) {
        return status(
          403,
          apiError("FORBIDDEN", "Só docentes podem marcar uma data como oficial.")
        );
      }
      const updated = await markAssessmentOfficial(params.id, actor, body ?? undefined);
      if (!updated) {
        return status(404, apiError("NOT_FOUND", "Avaliação não encontrada."));
      }
      return { data: updated };
    },
    {
      requireAuth: true,
      params: t.Object({ id: t.String() }),
      body: t.Optional(
        t.Object({
          date: t.Optional(t.String({ pattern: DATE_PATTERN })),
          time: t.Optional(t.String({ pattern: OPTIONAL_TIME_PATTERN })),
        })
      ),
      detail: {
        tags: ["Avaliações"],
        summary: "Marcar a data de uma avaliação como oficial (docente/admin)",
      },
    }
  )
  // editar avaliacao (docente ou admin)
  .patch(
    "/:id",
    async ({ params, body, actor, status }) => {
      if (!hasRole(actor, "teacher", "admin")) {
        return status(403, apiError("FORBIDDEN", "Só docentes ou administradores podem editar."));
      }
      const existing = await findAssessment(params.id);
      if (!existing) {
        return status(404, apiError("NOT_FOUND", "Avaliação não encontrada."));
      }
      const updated = await updateAssessment(params.id, body, actor);
      if (!updated) {
        return status(400, apiError("INVALID_INPUT", "Dados inválidos para atualizar avaliação."));
      }
      return { data: updated };
    },
    {
      requireAuth: true,
      params: t.Object({ id: t.String() }),
      body: t.Object({
        type: t.Optional(
          t.Union([
            t.Literal("Teste escrito"),
            t.Literal("Teste prático"),
            t.Literal("Mini-teste"),
            t.Literal("Entrega de projeto"),
            t.Literal("Apresentação"),
            t.Literal("Exame"),
          ])
        ),
        title: t.Optional(t.String()),
        classScope: t.Optional(t.String({ minLength: 1 })),
        date: t.Optional(t.String({ pattern: DATE_PATTERN })),
        time: t.Optional(t.String({ pattern: OPTIONAL_TIME_PATTERN })),
        weight: t.Optional(t.Number({ minimum: 1, maximum: 100 })),
        status: t.Optional(
          t.Union([
            t.Literal("official"),
            t.Literal("confirmed"),
            t.Literal("pending"),
            t.Literal("contested"),
          ])
        ),
      }),
      detail: {
        tags: ["Avaliações"],
        summary: "Editar dados de uma avaliação (docente/admin)",
      },
    }
  )
  // so quem registou a avaliacao (ou o admin) a pode apagar
  .delete(
    "/:id",
    async ({ params, actor, status }) => {
      const assessment = await findAssessment(params.id);
      if (!assessment) {
        return status(404, apiError("NOT_FOUND", "Avaliação não encontrada."));
      }
      if (assessment.createdBy !== actor.id && !hasRole(actor, "admin")) {
        return status(403, apiError("FORBIDDEN", "Só quem registou a avaliação a pode remover."));
      }
      await deleteAssessment(params.id);
      return { data: { deleted: true } };
    },
    {
      requireAuth: true,
      params: t.Object({ id: t.String() }),
      detail: {
        tags: ["Avaliações"],
        summary: "Remover avaliação (autor ou admin)",
      },
    }
  );
