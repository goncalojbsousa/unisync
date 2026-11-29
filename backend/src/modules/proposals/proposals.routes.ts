import { Elysia, t } from "elysia";
import { DATE_PATTERN, OPTIONAL_TIME_PATTERN, TIME_PATTERN } from "../../lib/date";
import { isEnrolledIn } from "../../lib/enrollments";
import { apiError } from "../../lib/http";
import { authPlugin, hasRole } from "../../plugins/auth.plugin";
import { io } from "../../ws/socket";
import { findAssessment } from "../assessments/assessments.service";
import {
  createProposal,
  decideProposal,
  deleteProposal,
  findProposal,
  listProposals,
  voteOnProposal,
} from "./proposals.service";

// resposta 404 repetida em varias rotas
const notFound = () => apiError("NOT_FOUND", "Proposta não encontrada.");

// rotas das propostas de mudanca de data, todas precisam de sessao
// as verificacoes de papel e de inscricao estao em cada rota
export const proposalsRoutes = new Elysia({ prefix: "/proposals" })
  .use(authPlugin)
  // propostas que o utilizador pode ver (filtradas pelas inscricoes)
  .get(
    "/",
    async ({ actor }) => {
      const data = await listProposals(actor);
      return { data };
    },
    {
      requireAuth: true,
      detail: {
        tags: ["Propostas"],
        summary: "Listar propostas de alteração de data do semestre ativo",
      },
    }
  )
  // so delegados e admin podem abrir votacoes, sempre sobre uma avaliacao que exista
  .post(
    "/",
    async ({ body, actor, set, status }) => {
      if (!hasRole(actor, "delegate", "admin")) {
        return status(403, apiError("FORBIDDEN", "Só delegados podem abrir votações."));
      }
      const assessment = await findAssessment(body.assessmentId);
      if (!assessment) {
        return status(404, apiError("NOT_FOUND", "Avaliação não encontrada."));
      }
      const created = await createProposal(body, assessment, actor);
      set.status = 201;
      return { data: created };
    },
    {
      requireAuth: true,
      body: t.Object({
        assessmentId: t.String({ minLength: 1 }),
        title: t.Optional(t.String()),
        justification: t.String({ minLength: 1 }),
        proposedDate: t.String({ pattern: DATE_PATTERN }),
        proposedTime: t.Optional(t.String({ pattern: OPTIONAL_TIME_PATTERN })),
        deadlineDate: t.String({ pattern: DATE_PATTERN }),
        deadlineTime: t.String({ pattern: TIME_PATTERN }),
        quorumPercent: t.Optional(t.Number({ minimum: 10, maximum: 100 })),
      }),
      detail: {
        tags: ["Propostas"],
        summary: "Abrir nova proposta de alteração de data (delegado/admin)",
      },
    }
  )
  // votar: a proposta tem de estar aberta (senao 409)
  // e o aluno tem de estar inscrito na uc e turma (senao 403)
  .put(
    "/:id/vote",
    async ({ params, body, actor, status }) => {
      const proposal = await findProposal(params.id);
      if (!proposal) return status(404, notFound());
      if (proposal.status !== "open") {
        return status(409, apiError("VOTING_CLOSED", "A votação desta proposta já terminou."));
      }
      if (!(await isEnrolledIn(actor.id, proposal.courseUnitId, proposal.classScope))) {
        return status(
          403,
          apiError("FORBIDDEN", "Só os alunos inscritos nesta UC e turma podem votar.")
        );
      }

      const updated = await voteOnProposal(proposal, body.choice, actor);
      if (!updated) return status(404, notFound());

      // votacao ao vivo: envia a nova contagem a todos os utilizadores ligados
      // so vao as contagens, nunca o voto de cada pessoa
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
      params: t.Object({ id: t.String() }),
      body: t.Object({
        choice: t.Union([t.Literal("for"), t.Literal("against"), t.Literal("abstain")]),
      }),
      detail: {
        tags: ["Propostas"],
        summary: "Registar ou atualizar voto (alunos inscritos, votação aberta)",
      },
    }
  )
  // decisao do docente: so docente ou admin, em propostas abertas ou aprovadas pela turma
  .post(
    "/:id/decision",
    async ({ params, body, actor, status }) => {
      if (!hasRole(actor, "teacher", "admin")) {
        return status(403, apiError("FORBIDDEN", "Só docentes podem decidir propostas."));
      }
      const proposal = await findProposal(params.id);
      if (!proposal) return status(404, notFound());
      if (proposal.status !== "approved" && proposal.status !== "open") {
        return status(409, apiError("ALREADY_DECIDED", "Esta proposta já não pode ser decidida."));
      }

      const updated = await decideProposal(proposal, body.approved, body.note, actor);
      if (!updated) return status(404, notFound());
      return { data: updated };
    },
    {
      requireAuth: true,
      params: t.Object({ id: t.String() }),
      body: t.Object({
        approved: t.Boolean(),
        note: t.Optional(t.String()),
      }),
      detail: {
        tags: ["Propostas"],
        summary: "Decisão do docente sobre uma proposta aprovada (docente/admin)",
      },
    }
  )
  // so quem abriu a votacao (ou o admin) a pode apagar
  .delete(
    "/:id",
    async ({ params, actor, status }) => {
      const proposal = await findProposal(params.id);
      if (!proposal) return status(404, notFound());
      if (proposal.createdBy !== actor.id && !hasRole(actor, "admin")) {
        return status(403, apiError("FORBIDDEN", "Só quem abriu a votação a pode remover."));
      }
      await deleteProposal(proposal._id);
      return { data: { deleted: true } };
    },
    {
      requireAuth: true,
      params: t.Object({ id: t.String() }),
      detail: {
        tags: ["Propostas"],
        summary: "Remover proposta (autor ou admin)",
      },
    }
  );
