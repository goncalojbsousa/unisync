import { Elysia } from "elysia";
import { isEnrolledIn } from "../../lib/enrollments";
import { conflict, forbidden } from "../../lib/errors";
import { idParamsSchema } from "../../lib/http";
import { authPlugin, hasRole } from "../../plugins/auth.plugin";
import { io } from "../../ws/socket";
import { requireAssessment } from "../assessments/assessments.service";
import { closeProposal, decideProposal } from "./proposals.actions";
import {
  createProposalBodySchema,
  decideProposalBodySchema,
  voteProposalBodySchema,
} from "./proposals.schemas";
import {
  createProposal,
  deleteProposal,
  listProposals,
  requireProposal,
  voteOnProposal,
} from "./proposals.service";

export const proposalsRoutes = new Elysia({ prefix: "/proposals", tags: ["Propostas"] })
  .use(authPlugin)
  .get("/", async ({ actor }) => ({ data: await listProposals(actor) }), {
    requireAuth: true,
    detail: { summary: "Listar propostas de alteração de data do semestre ativo" },
  })
  .post(
    "/",
    async ({ body, actor, set }) => {
      const assessment = await requireAssessment(body.assessmentId);
      const created = await createProposal(body, assessment, actor);
      set.status = 201;
      return { data: created };
    },
    {
      requireRoles: ["delegate", "admin"],
      body: createProposalBodySchema,
      detail: { summary: "Abrir nova proposta de alteração de data (delegado/admin)" },
    }
  )
  .put(
    "/:id/vote",
    async ({ params, body, actor }) => {
      const proposal = await requireProposal(params.id);
      if (proposal.status !== "open") {
        throw conflict("VOTING_CLOSED", "A votação desta proposta já terminou.");
      }
      if (!(await isEnrolledIn(actor.id, proposal.courseUnitId, proposal.classScope))) {
        throw forbidden("Só os alunos inscritos nesta UC e turma podem votar.");
      }

      const updated = await voteOnProposal(proposal, body.choice, actor);

      io.emit("proposal:votes", {
        proposalId: updated.id,
        votesFor: updated.votesFor,
        votesAgainst: updated.votesAgainst,
        votesAbstain: updated.votesAbstain,
      });

      return { data: updated };
    },
    {
      requireAuth: true,
      params: idParamsSchema,
      body: voteProposalBodySchema,
      detail: { summary: "Registar ou atualizar voto (alunos inscritos, votação aberta)" },
    }
  )
  .post(
    "/:id/close",
    async ({ params, actor }) => {
      const proposal = await requireProposal(params.id);
      if (proposal.status !== "open") {
        throw conflict("VOTING_CLOSED", "A votação desta proposta já terminou.");
      }

      const closed = await closeProposal(proposal, actor);
      return { data: closed };
    },
    {
      requireRoles: ["admin"],
      params: idParamsSchema,
      detail: { summary: "Encerrar manualmente uma votação aberta (admin)" },
    }
  )
  .post(
    "/:id/decision",
    async ({ params, body, actor }) => {
      const proposal = await requireProposal(params.id);
      if (proposal.status === "open") {
        throw conflict("VOTING_OPEN", "Só podes decidir depois de a votação da turma terminar.");
      }
      if (proposal.status !== "approved") {
        throw conflict("ALREADY_DECIDED", "Esta proposta já não pode ser decidida.");
      }

      const updated = await decideProposal(proposal, body.approved, body.note, actor);
      return { data: updated };
    },
    {
      requireRoles: ["teacher", "admin"],
      params: idParamsSchema,
      body: decideProposalBodySchema,
      detail: {
        summary: "Decisão do docente sobre uma proposta aprovada pela turma (docente/admin)",
      },
    }
  )
  .delete(
    "/:id",
    async ({ params, actor }) => {
      const proposal = await requireProposal(params.id);
      if (proposal.createdBy !== actor.id && !hasRole(actor, "admin")) {
        throw forbidden("Só quem abriu a votação a pode remover.");
      }
      await deleteProposal(proposal._id);
      return { data: { deleted: true } };
    },
    {
      requireAuth: true,
      params: idParamsSchema,
      detail: { summary: "Remover proposta (autor ou admin)" },
    }
  );
