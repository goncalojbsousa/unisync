import { Elysia, t } from "elysia";
import { apiError } from "../../lib/http";
import { resolveOptionalActor } from "../../plugins/auth.plugin";
import {
  confirmAssessment,
  contestAssessment,
  createAssessment,
  deleteAssessment,
  listAssessments,
} from "./assessments.service";

export const assessmentsRoutes = new Elysia({ prefix: "/assessments" })
  .get(
    "/",
    async () => {
      const data = await listAssessments();
      return { data };
    },
    {
      detail: {
        tags: ["Avaliações"],
        summary: "Listar avaliações do semestre ativo",
      },
    }
  )
  .post(
    "/",
    async ({ body, request, set }) => {
      const actor = await resolveOptionalActor(request.headers);
      const created = await createAssessment(body, actor);
      set.status = 201;
      return { data: created };
    },
    {
      body: t.Object({
        unitId: t.Optional(t.String()),
        unitAcronym: t.String({ minLength: 1 }),
        unitName: t.Optional(t.String()),
        type: t.String({ minLength: 1 }),
        title: t.Optional(t.String()),
        classScope: t.String({ minLength: 1 }),
        date: t.String({ minLength: 10 }),
        time: t.Optional(t.String()),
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
  .post(
    "/:id/confirm",
    async ({ params, request, status }) => {
      const actor = await resolveOptionalActor(request.headers);
      const updated = await confirmAssessment(params.id, actor);
      if (!updated) {
        return status(404, apiError("NOT_FOUND", "Avaliação não encontrada."));
      }
      return { data: updated };
    },
    {
      params: t.Object({ id: t.String() }),
      detail: {
        tags: ["Avaliações"],
        summary: "Confirmar data de uma avaliação",
      },
    }
  )
  .post(
    "/:id/contest",
    async ({ params, body, request, status }) => {
      const actor = await resolveOptionalActor(request.headers);
      const updated = await contestAssessment(params.id, actor, body?.reason);
      if (!updated) {
        return status(404, apiError("NOT_FOUND", "Avaliação não encontrada."));
      }
      return { data: updated };
    },
    {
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
  .delete(
    "/:id",
    async ({ params, status }) => {
      const removed = await deleteAssessment(params.id);
      if (!removed) {
        return status(404, apiError("NOT_FOUND", "Avaliação não encontrada."));
      }
      return { data: { deleted: true } };
    },
    {
      params: t.Object({ id: t.String() }),
      detail: {
        tags: ["Avaliações"],
        summary: "Remover avaliação por ID",
      },
    }
  );
