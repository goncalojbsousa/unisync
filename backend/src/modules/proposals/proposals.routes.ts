import { Elysia, t } from "elysia";
import { apiError } from "../../lib/http";
import { resolveOptionalActor } from "../../plugins/auth.plugin";
import { createProposal, deleteProposal, listProposals, voteOnProposal } from "./proposals.service";

export const proposalsRoutes = new Elysia({ prefix: "/proposals" })
  .get(
    "/",
    async ({ request }) => {
      const actor = await resolveOptionalActor(request.headers);
      const data = await listProposals(actor);
      return { data };
    },
    {
      detail: {
        tags: ["Propostas"],
        summary: "Listar propostas de alteração de data do semestre ativo",
      },
    }
  )
  .post(
    "/",
    async ({ body, request, set }) => {
      const actor = await resolveOptionalActor(request.headers);
      const created = await createProposal(body, actor);
      set.status = 201;
      return { data: created };
    },
    {
      body: t.Object({
        assessmentId: t.Optional(t.String()),
        unitAcronym: t.String({ minLength: 1 }),
        unitName: t.Optional(t.String()),
        classScope: t.String({ minLength: 1 }),
        assessmentType: t.String({ minLength: 1 }),
        title: t.Optional(t.String()),
        justification: t.String({ minLength: 1 }),
        authorName: t.Optional(t.String()),
        currentDate: t.String({ minLength: 10 }),
        currentTime: t.Optional(t.String()),
        proposedDate: t.String({ minLength: 10 }),
        proposedTime: t.Optional(t.String()),
        deadlineDate: t.String({ minLength: 10 }),
        deadlineTime: t.Optional(t.String()),
        quorumPercent: t.Optional(t.Number({ minimum: 10, maximum: 100 })),
      }),
      detail: {
        tags: ["Propostas"],
        summary: "Abrir nova proposta de alteração de data no MongoDB",
      },
    }
  )
  .put(
    "/:id/vote",
    async ({ params, body, request, status }) => {
      const actor = await resolveOptionalActor(request.headers);
      const updated = await voteOnProposal(params.id, body.choice, actor);
      if (!updated) {
        return status(404, apiError("NOT_FOUND", "Proposta não encontrada."));
      }
      return { data: updated };
    },
    {
      params: t.Object({ id: t.String() }),
      body: t.Object({
        choice: t.Union([t.Literal("for"), t.Literal("against"), t.Literal("abstain")]),
      }),
      detail: {
        tags: ["Propostas"],
        summary: "Registar ou atualizar voto numa proposta",
      },
    }
  )
  .delete(
    "/:id",
    async ({ params, status }) => {
      const removed = await deleteProposal(params.id);
      if (!removed) {
        return status(404, apiError("NOT_FOUND", "Proposta não encontrada."));
      }
      return { data: { deleted: true } };
    },
    {
      params: t.Object({ id: t.String() }),
      detail: {
        tags: ["Propostas"],
        summary: "Remover proposta por ID",
      },
    }
  );
