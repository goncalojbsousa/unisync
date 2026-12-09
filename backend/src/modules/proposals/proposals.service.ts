import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type {
  AssessmentDoc,
  ProposalDoc,
  ProposalVoteChoice,
  ProposalVoteDoc,
} from "../../db/models";
import { getActiveTermId, getCourseUnitMap } from "../../lib/academic";
import {
  assertValidVotingDeadline,
  getSemesterWeekFromDateIso,
  parseUtcDateTime,
  toTimeString,
} from "../../lib/date";
import { countEnrolled, getActorScopeFilter, isEnrolledIn } from "../../lib/enrollments";
import { notFound } from "../../lib/errors";
import { parseObjectId } from "../../lib/http";
import { findUserImages } from "../../lib/users";
import type { RequestActor } from "../../plugins/auth.plugin";
import { io } from "../../ws/socket";
import { mapAssessmentTypeToLabel } from "../assessments/assessments.mapper";
import { notifyEnrolledUsers } from "../notifications/notifications.service";
import { closeExpiredProposals } from "./proposals.lifecycle";
import {
  type CreateProposalInput,
  getShortTypeLabel,
  type ProposalDto,
  toProposalDto,
} from "./proposals.mapper";

// Procura uma proposta pelo ID (já com o estado atualizado se o prazo expirou)
export async function findProposal(id: string): Promise<ProposalDoc | null> {
  const proposalId = parseObjectId(id);
  if (!proposalId) return null;
  await closeExpiredProposals();
  return getCollections().proposals.findOne({ _id: proposalId });
}

export async function requireProposal(id: string): Promise<ProposalDoc> {
  const doc = await findProposal(id);
  if (!doc) throw notFound("Proposta não encontrada.");
  return doc;
}

// Carrega a proposta, a UC e os votos e devolve no formato DTO
export async function getProposalDto(
  proposalId: ObjectId,
  actorId: string
): Promise<ProposalDto | null> {
  const c = getCollections();
  const doc = await c.proposals.findOne({ _id: proposalId });
  if (!doc) return null;

  const [unit, votes, images] = await Promise.all([
    c.courseUnits.findOne({ _id: doc.courseUnitId }),
    c.proposalVotes.find({ proposalId }).toArray(),
    findUserImages([doc.createdBy]),
  ]);
  return toProposalDto(doc, unit ?? undefined, votes, actorId, images.get(doc.createdBy) ?? null);
}

// Lista as propostas do semestre ativo, das mais recentes para as mais antigas
export async function listProposals(actor: RequestActor): Promise<ProposalDto[]> {
  await closeExpiredProposals();
  const scope = await getActorScopeFilter(actor);
  if (!scope) return [];

  const c = getCollections();
  const termId = await getActiveTermId();
  const docs = await c.proposals
    .find({ academicTermId: termId, ...scope })
    .sort({ createdAt: -1 })
    .toArray();
  if (docs.length === 0) return [];

  const proposalIds = docs.map((d) => d._id);
  const [unitMap, votes, images] = await Promise.all([
    getCourseUnitMap(docs.map((d) => d.courseUnitId)),
    c.proposalVotes.find({ proposalId: { $in: proposalIds } }).toArray(),
    findUserImages(docs.map((d) => d.createdBy)),
  ]);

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
      actor.id,
      images.get(doc.createdBy) ?? null
    )
  );
}

// Abre uma proposta para alterar a data de uma avaliação existente
export async function createProposal(
  input: CreateProposalInput,
  assessment: AssessmentDoc,
  actor: RequestActor
): Promise<ProposalDto> {
  const deadlineAt = assertValidVotingDeadline(input.deadlineDate, input.deadlineTime, "votação");
  const now = new Date();

  const c = getCollections();
  const unit = await c.courseUnits.findOne({ _id: assessment.courseUnitId });
  const unitAcronym = unit?.acronym ?? "UC";
  const typeLabel = mapAssessmentTypeToLabel(assessment.type);
  const currentWeek = assessment.weekNumber;
  const proposedWeek = getSemesterWeekFromDateIso(input.proposedDate);
  const proposedTime = input.proposedTime?.trim() || toTimeString(assessment.date);

  const title =
    input.title?.trim() ||
    `Mover ${getShortTypeLabel(typeLabel)} de ${unitAcronym} da semana ${currentWeek} para a ${proposedWeek}`;

  const doc: ProposalDoc = {
    _id: new ObjectId(),
    assessmentId: assessment._id,
    courseUnitId: assessment.courseUnitId,
    academicTermId: assessment.academicTermId,
    classScope: assessment.classScope,
    createdBy: actor.id,
    authorName: actor.name,
    authorRole: actor.role === "delegate" ? "Delegado(a)" : "Administração",
    assessmentType: typeLabel,
    title,
    justification: input.justification.trim(),
    currentDate: assessment.date,
    currentWeekNumber: currentWeek,
    proposedDate: parseUtcDateTime(input.proposedDate, proposedTime),
    proposedWeekNumber: proposedWeek,
    quorumPercent: Math.round(input.quorumPercent ?? 50),
    eligibleVotersCount: Math.max(
      1,
      await countEnrolled(assessment.courseUnitId, assessment.classScope)
    ),
    deadlineAt,
    status: "open",
    createdAt: now,
    updatedAt: now,
  };

  await c.proposals.insertOne(doc);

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

  void notifyEnrolledUsers({
    courseUnitId: doc.courseUnitId,
    classScope: doc.classScope,
    excludeUserId: actor.id,
    prefKey: "classVotes",
    type: "proposal_opened",
    title: `Nova votação em ${unitAcronym}`,
    body: `${actor.name} abriu uma proposta: ${doc.title}.`,
    actionLabel: "Ver proposta",
    actionUrl: "/avaliacoes",
    relatedEntity: { kind: "proposal", id: doc._id.toHexString() },
  }).catch((err) => console.error("[notifications] Erro ao notificar proposta aberta:", err));

  const dto = (await getProposalDto(doc._id, actor.id)) as ProposalDto;
  io.emit("proposal:created", { proposalId: dto.id });
  return dto;
}

// Regista ou atualiza o voto do aluno (upsert)
export async function voteOnProposal(
  proposal: ProposalDoc,
  choice: ProposalVoteChoice,
  actor: RequestActor
): Promise<ProposalDto> {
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

  const dto = await getProposalDto(proposal._id, actor.id);
  if (!dto) throw notFound("Proposta não encontrada.");
  return dto;
}

// Remove a proposta e todos os seus votos
export async function deleteProposal(proposalId: ObjectId): Promise<void> {
  const c = getCollections();
  await c.proposals.deleteOne({ _id: proposalId });
  await c.proposalVotes.deleteMany({ proposalId });
  io.emit("proposal:deleted", { proposalId: proposalId.toHexString() });
}
