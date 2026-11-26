import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type {
  AssessmentDoc,
  ProposalDoc,
  ProposalStatus,
  ProposalVoteChoice,
  ProposalVoteDoc,
} from "../../db/models";
import { getActiveTermId, getCourseUnitMap } from "../../lib/academic";
import { getSemesterWeekFromDateIso, parseUtcDateTime, toTimeString } from "../../lib/date";
import {
  countEnrolled,
  enrolledScopeFilter,
  getUserEnrollments,
  isEnrolledIn,
  seesAllUnits,
} from "../../lib/enrollments";
import { parseObjectId } from "../../lib/http";
import type { RequestActor } from "../../plugins/auth.plugin";
import { mapAssessmentTypeToLabel } from "../assessments/assessments.mapper";
import {
  type CreateProposalInput,
  getShortTypeLabel,
  type ProposalDto,
  toProposalDto,
} from "./proposals.mapper";

// calcula o resultado de uma votacao que terminou
// participacao = votos / alunos elegiveis, em percentagem (abstencoes contam como participacao)
// se a participacao nao chegar ao quorum a proposta fica expired
// com quorum fica approved se houver mais votos a favor do que contra, senao rejected
function getVotingResult(doc: ProposalDoc, votes: ProposalVoteDoc[]): ProposalStatus {
  const participation = (votes.length / Math.max(1, doc.eligibleVotersCount)) * 100;
  if (participation < doc.quorumPercent) return "expired";

  const votesFor = votes.filter((vote) => vote.choice === "for").length;
  const votesAgainst = votes.filter((vote) => vote.choice === "against").length;
  return votesFor > votesAgainst ? "approved" : "rejected";
}

// fecha as propostas abertas cujo prazo ja passou
// nao ha tarefas agendadas: e chamada sempre que alguem lista ou procura propostas
// o filtro status open no update evita fechar a mesma proposta duas vezes
async function closeExpiredProposals(): Promise<void> {
  const c = getCollections();
  const expired = await c.proposals
    .find({ status: "open", deadlineAt: { $lte: new Date() } })
    .toArray();

  for (const doc of expired) {
    const votes = await c.proposalVotes.find({ proposalId: doc._id }).toArray();
    await c.proposals.updateOne(
      { _id: doc._id, status: "open" },
      { $set: { status: getVotingResult(doc, votes), updatedAt: new Date() } }
    );
  }
}

// procura uma proposta pelo id, ja com o estado certo se o prazo tiver passado
export async function findProposal(id: string): Promise<ProposalDoc | null> {
  const proposalId = parseObjectId(id);
  if (!proposalId) return null;
  await closeExpiredProposals();
  return getCollections().proposals.findOne({ _id: proposalId });
}

// carrega a proposta, a uc e os votos e devolve no formato do frontend
async function getProposalDto(proposalId: ObjectId, actorId: string): Promise<ProposalDto | null> {
  const c = getCollections();
  const doc = await c.proposals.findOne({ _id: proposalId });
  if (!doc) return null;

  const [unit, votes] = await Promise.all([
    c.courseUnits.findOne({ _id: doc.courseUnitId }),
    c.proposalVotes.find({ proposalId }).toArray(),
  ]);
  return toProposalDto(doc, unit ?? undefined, votes, actorId);
}

// lista as propostas do semestre ativo, das mais recentes para as mais antigas
// docentes e admin veem todas, os alunos so as das suas ucs e turmas
export async function listProposals(actor: RequestActor): Promise<ProposalDto[]> {
  await closeExpiredProposals();
  const c = getCollections();
  const termId = await getActiveTermId();

  let scope = {};
  if (!seesAllUnits(actor)) {
    const filter = enrolledScopeFilter(await getUserEnrollments(actor.id));
    if (!filter) return [];
    scope = filter;
  }

  const docs = await c.proposals
    .find({ academicTermId: termId, ...scope })
    .sort({ createdAt: -1 })
    .toArray();
  if (docs.length === 0) return [];

  const proposalIds = docs.map((d) => d._id);
  const [unitMap, votes] = await Promise.all([
    getCourseUnitMap(docs.map((d) => d.courseUnitId)),
    c.proposalVotes.find({ proposalId: { $in: proposalIds } }).toArray(),
  ]);

  // agrupa os votos por proposta para contar os de cada uma
  const votesByProposal = new Map<string, ProposalVoteDoc[]>();
  for (const vote of votes) {
    const key = vote.proposalId.toHexString();
    const list = votesByProposal.get(key) ?? [];
    list.push(vote);
    votesByProposal.set(key, list);
  }

  return docs.map((doc) =>
    toProposalDto(
      doc,
      unitMap.get(doc.courseUnitId.toHexString()),
      votesByProposal.get(doc._id.toHexString()) ?? [],
      actor.id
    )
  );
}

// abre uma proposta para mudar a data de uma avaliacao
// a rota ja verificou que e delegado ou admin e que a avaliacao existe
// a uc, a turma e a data atual vem da avaliacao, assim nao podem estar erradas
export async function createProposal(
  input: CreateProposalInput,
  assessment: AssessmentDoc,
  actor: RequestActor
): Promise<ProposalDto> {
  const c = getCollections();
  const unit = await c.courseUnits.findOne({ _id: assessment.courseUnitId });
  const typeLabel = mapAssessmentTypeToLabel(assessment.type);
  const currentWeek = assessment.weekNumber;
  const proposedWeek = getSemesterWeekFromDateIso(input.proposedDate);
  // sem hora nova a avaliacao fica a mesma hora noutro dia
  const proposedTime = input.proposedTime || toTimeString(assessment.date);

  const now = new Date();
  const title =
    input.title?.trim() ||
    `Mover ${getShortTypeLabel(typeLabel)} de ${unit?.acronym} da semana ${currentWeek} para a ${proposedWeek}`;

  const doc: ProposalDoc = {
    _id: new ObjectId(),
    assessmentId: assessment._id,
    courseUnitId: assessment.courseUnitId,
    academicTermId: assessment.academicTermId,
    classScope: assessment.classScope,
    createdBy: actor.id,
    authorName: actor.name,
    authorRole: actor.role === "delegate" ? "Delegada" : "Administração",
    assessmentType: typeLabel,
    title,
    justification: input.justification.trim(),
    currentDate: assessment.date,
    currentWeekNumber: currentWeek,
    proposedDate: parseUtcDateTime(input.proposedDate, proposedTime),
    proposedWeekNumber: proposedWeek,
    quorumPercent: Math.round(input.quorumPercent ?? 50),
    // alunos inscritos na uc e turma quando a proposta abre, base do quorum (minimo 1)
    eligibleVotersCount: Math.max(
      1,
      await countEnrolled(assessment.courseUnitId, assessment.classScope)
    ),
    deadlineAt: parseUtcDateTime(input.deadlineDate, input.deadlineTime),
    status: "open",
    createdAt: now,
    updatedAt: now,
  };

  await c.proposals.insertOne(doc);

  // quem abre a votacao vota logo a favor, mas so se for aluno dessa turma
  if (await isEnrolledIn(actor.id, assessment.courseUnitId, assessment.classScope)) {
    await c.proposalVotes.insertOne({
      _id: new ObjectId(),
      proposalId: doc._id,
      userId: actor.id,
      choice: "for",
      createdAt: now,
      updatedAt: now,
    });
  }

  // a proposta acabou de ser criada, por isso existe sempre
  return (await getProposalDto(doc._id, actor.id)) as ProposalDto;
}

// regista o voto do aluno, ou altera o voto se ja tinha votado (upsert)
// a rota ja verificou que a votacao esta aberta e que o aluno pode votar
export async function voteOnProposal(
  proposal: ProposalDoc,
  choice: ProposalVoteChoice,
  actor: RequestActor
): Promise<ProposalDto | null> {
  const c = getCollections();
  const now = new Date();
  await c.proposalVotes.updateOne(
    { proposalId: proposal._id, userId: actor.id },
    {
      $set: { choice, updatedAt: now },
      $setOnInsert: {
        _id: new ObjectId(),
        proposalId: proposal._id,
        userId: actor.id,
        createdAt: now,
      },
    },
    { upsert: true }
  );
  await c.proposals.updateOne({ _id: proposal._id }, { $set: { updatedAt: now } });

  return getProposalDto(proposal._id, actor.id);
}

// guarda a decisao do docente sobre uma proposta aprovada pela turma
// se o docente aceitar, a avaliacao muda para a nova data e fica oficial
export async function decideProposal(
  proposal: ProposalDoc,
  approved: boolean,
  note: string | undefined,
  actor: RequestActor
): Promise<ProposalDto | null> {
  const c = getCollections();
  const now = new Date();
  const trimmedNote = note?.trim();

  await c.proposals.updateOne(
    { _id: proposal._id },
    {
      $set: {
        status: approved ? "confirmed_by_teacher" : "declined_by_teacher",
        teacherDecision: {
          decidedBy: actor.id,
          approved,
          decidedAt: now,
          // a nota so e guardada se o docente escreveu alguma coisa
          ...(trimmedNote ? { note: trimmedNote } : {}),
        },
        updatedAt: now,
      },
    }
  );

  if (approved) {
    await c.assessments.updateOne(
      { _id: proposal.assessmentId },
      {
        $set: {
          date: proposal.proposedDate,
          weekNumber: proposal.proposedWeekNumber,
          status: "official",
          officialConfirmedBy: actor.id,
          officialConfirmedAt: now,
          updatedAt: now,
        },
      }
    );
  }

  return getProposalDto(proposal._id, actor.id);
}

// apaga a proposta e todos os votos dela
export async function deleteProposal(proposalId: ObjectId): Promise<void> {
  const c = getCollections();
  await c.proposals.deleteOne({ _id: proposalId });
  await c.proposalVotes.deleteMany({ proposalId });
}
