import { Elysia } from "elysia";
import { forbidden } from "../../lib/errors";
import { idParamsSchema } from "../../lib/http";
import { authPlugin, hasRole } from "../../plugins/auth.plugin";
import {
  confirmAssessment,
  contestAssessment,
  markAssessmentOfficial,
} from "./assessments.actions";
import { getClassLoad } from "./assessments.load";
import {
  contestAssessmentBodySchema,
  createAssessmentBodySchema,
  officialAssessmentBodySchema,
  updateAssessmentBodySchema,
} from "./assessments.schemas";
import {
  createAssessment,
  deleteAssessment,
  listAssessments,
  requireAssessment,
  updateAssessment,
} from "./assessments.service";

export const assessmentsRoutes = new Elysia({ prefix: "/assessments", tags: ["Avaliações"] })
  .use(authPlugin)
  .get("/", async ({ actor }) => ({ data: await listAssessments(actor) }), {
    requireAuth: true,
    detail: { summary: "Listar avaliações do semestre ativo" },
  })
  .post(
    "/",
    async ({ body, actor, set }) => {
      const created = await createAssessment(body, actor);
      set.status = 201;
      return { data: created };
    },
    {
      requireAuth: true,
      body: createAssessmentBodySchema,
      detail: { summary: "Criar nova avaliação no MongoDB" },
    }
  )
  .get("/:id/class-load", async ({ params }) => ({ data: await getClassLoad(params.id) }), {
    requireRoles: ["teacher", "admin"],
    params: idParamsSchema,
    detail: { summary: "Carga semanal agregada dos alunos de uma avaliação (docente/admin)" },
  })
  .post(
    "/:id/confirm",
    async ({ params, actor }) => ({ data: await confirmAssessment(params.id, actor) }),
    {
      requireAuth: true,
      params: idParamsSchema,
      detail: { summary: "Confirmar data de uma avaliação" },
    }
  )
  .post(
    "/:id/contest",
    async ({ params, body, actor }) => ({
      data: await contestAssessment(params.id, actor, body?.reason),
    }),
    {
      requireAuth: true,
      params: idParamsSchema,
      body: contestAssessmentBodySchema,
      detail: { summary: "Contestar data de uma avaliação" },
    }
  )
  .post(
    "/:id/official",
    async ({ params, body, actor }) => ({
      data: await markAssessmentOfficial(params.id, actor, body ?? undefined),
    }),
    {
      requireRoles: ["teacher", "admin"],
      params: idParamsSchema,
      body: officialAssessmentBodySchema,
      detail: { summary: "Marcar a data de uma avaliação como oficial (docente/admin)" },
    }
  )
  .patch(
    "/:id",
    async ({ params, body, actor }) => ({ data: await updateAssessment(params.id, body, actor) }),
    {
      requireRoles: ["teacher", "admin"],
      params: idParamsSchema,
      body: updateAssessmentBodySchema,
      detail: { summary: "Editar dados de uma avaliação (docente/admin)" },
    }
  )
  .delete(
    "/:id",
    async ({ params, actor }) => {
      const assessment = await requireAssessment(params.id);
      if (assessment.createdBy !== actor.id && !hasRole(actor, "admin")) {
        throw forbidden("Só quem registou a avaliação a pode remover.");
      }
      await deleteAssessment(assessment._id);
      return { data: { deleted: true } };
    },
    {
      requireAuth: true,
      params: idParamsSchema,
      detail: { summary: "Remover avaliação (autor ou admin)" },
    }
  );
