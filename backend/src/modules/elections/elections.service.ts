import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { DelegateElectionDoc, ElectionCandidate } from "../../db/models";
import { getActiveTermId } from "../../lib/academic";
import { assertValidVotingDeadline } from "../../lib/date";
import { badRequest, conflict, notFound } from "../../lib/errors";
import { parseObjectId } from "../../lib/http";
import { findUserImages } from "../../lib/users";
import type { RequestActor } from "../../plugins/auth.plugin";
import { io } from "../../ws/socket";
import { notifyUsers } from "../notifications/notifications.service";
import { closeExpiredElections, finalizeElection } from "./elections.lifecycle";
import { type ElectionDto, toElectionDto } from "./elections.mapper";

export interface CreateElectionInput {
  courseCode: string;
  curricularYear: number;
  deadlineDate: string;
  deadlineTime: string;
  candidates: ElectionCandidate[];
}

export interface AddCandidateInput {
  userId?: string;
  name?: string;
  studentNumber?: string;
  pitch: string;
}

async function hydrateElection(doc: DelegateElectionDoc, actorId: string): Promise<ElectionDto> {
  const collections = getCollections();
  const [course, votes, images] = await Promise.all([
    collections.courses.findOne({ _id: doc.courseId }),
    collections.delegateElectionVotes.find({ electionId: doc._id }).toArray(),
    findUserImages(doc.candidates.map((candidate) => candidate.userId)),
  ]);
  return toElectionDto(doc, course ?? undefined, votes, actorId, images);
}

async function requireElection(id: string): Promise<DelegateElectionDoc> {
  const objectId = parseObjectId(id);
  if (!objectId) throw notFound("Eleição não encontrada.");
  await closeExpiredElections();
  const doc = await getCollections().delegateElections.findOne({ _id: objectId });
  if (!doc) throw notFound("Eleição não encontrada.");
  return doc;
}

async function countEligibleVoters(courseId: ObjectId, curricularYear: number): Promise<number> {
  const collections = getCollections();
  const termId = await getActiveTermId();
  const units = await collections.courseUnits
    .find({ courseId, curricularYear }, { projection: { _id: 1 } })
    .toArray();
  if (units.length === 0) return 1;

  const userIds = await collections.enrollments.distinct("userId", {
    academicTermId: termId,
    courseUnitId: { $in: units.map((unit) => unit._id) },
  });
  return Math.max(1, userIds.length);
}

/** Lista as eleições do semestre ativo, das mais recentes para as mais antigas. */
export async function listElections(actor: RequestActor): Promise<ElectionDto[]> {
  await closeExpiredElections();
  const collections = getCollections();
  const termId = await getActiveTermId();

  const docs = await collections.delegateElections
    .find({ academicTermId: termId })
    .sort({ createdAt: -1 })
    .toArray();
  if (docs.length === 0) return [];

  const courseIds = Array.from(new Set(docs.map((doc) => doc.courseId.toHexString()))).map(
    (id) => new ObjectId(id)
  );
  const [courses, allVotes, images] = await Promise.all([
    collections.courses.find({ _id: { $in: courseIds } }).toArray(),
    collections.delegateElectionVotes
      .find({ electionId: { $in: docs.map((doc) => doc._id) } })
      .toArray(),
    findUserImages(docs.flatMap((doc) => doc.candidates.map((candidate) => candidate.userId))),
  ]);

  const courseById = new Map(courses.map((course) => [course._id.toHexString(), course]));
  const votesByElection = new Map<string, typeof allVotes>();
  for (const vote of allVotes) {
    const key = vote.electionId.toHexString();
    const list = votesByElection.get(key) ?? [];
    list.push(vote);
    votesByElection.set(key, list);
  }

  return docs.map((doc) =>
    toElectionDto(
      doc,
      courseById.get(doc.courseId.toHexString()),
      votesByElection.get(doc._id.toHexString()) ?? [],
      actor.id,
      images
    )
  );
}

/** Cria uma nova eleição do delegado de turma para um curso e ano curricular. */
export async function createElection(
  input: CreateElectionInput,
  actor: RequestActor
): Promise<ElectionDto> {
  await closeExpiredElections();
  const collections = getCollections();
  const termId = await getActiveTermId();

  const course = await collections.courses.findOne({ code: input.courseCode.trim().toUpperCase() });
  if (!course) {
    throw badRequest("INVALID_COURSE", "Curso não encontrado.");
  }

  const deadlineAt = assertValidVotingDeadline(input.deadlineDate, input.deadlineTime, "eleição");
  const now = new Date();

  const existingOpen = await collections.delegateElections.findOne({
    courseId: course._id,
    academicTermId: termId,
    curricularYear: input.curricularYear,
    status: "open",
  });
  if (existingOpen) {
    throw conflict("ELECTION_ALREADY_OPEN", "Já existe uma eleição aberta para este curso e ano.");
  }

  const seenCandidates = new Set<string>();
  const candidates: ElectionCandidate[] = [];
  for (const item of input.candidates) {
    const userId = item.userId.trim();
    const name = item.name.trim();
    if (!userId || !name || seenCandidates.has(userId)) continue;
    seenCandidates.add(userId);
    candidates.push({
      userId,
      name,
      studentNumber: item.studentNumber.trim() || "—",
      pitch: item.pitch.trim(),
    });
  }

  const eligibleVotersCount = await countEligibleVoters(course._id, input.curricularYear);
  const doc: DelegateElectionDoc = {
    _id: new ObjectId(),
    courseId: course._id,
    academicTermId: termId,
    curricularYear: input.curricularYear,
    status: "open",
    eligibleVotersCount,
    deadlineAt,
    candidates,
    createdAt: now,
    updatedAt: now,
  };

  await collections.delegateElections.insertOne(doc);

  const units = await collections.courseUnits
    .find(
      { courseId: course._id, curricularYear: input.curricularYear },
      { projection: { _id: 1 } }
    )
    .toArray();
  if (units.length > 0) {
    const recipientIds = await collections.enrollments.distinct("userId", {
      academicTermId: termId,
      courseUnitId: { $in: units.map((unit) => unit._id) },
    });
    void notifyUsers({
      userIds: recipientIds.filter((id) => id !== actor.id),
      prefKey: "classVotes",
      type: "election_opened",
      title: `Eleição do delegado aberta (${course.code} · ${input.curricularYear}.º ano)`,
      body: "Já podes escolher quem vai representar a turma neste semestre.",
      actionLabel: "Votar agora",
      actionUrl: "/turma",
      relatedEntity: { kind: "election", id: doc._id.toHexString() },
    }).catch((err) => console.error("[elections] Erro ao notificar abertura:", err));
  }

  const dto = await hydrateElection(doc, actor.id);
  io.emit("election:created", { electionId: dto.id });
  return dto;
}

/** Adiciona um candidato a uma eleição aberta (auto-candidatura ou por admin/docente). */
export async function addElectionCandidate(
  id: string,
  input: AddCandidateInput,
  actor: RequestActor
): Promise<ElectionDto> {
  const doc = await requireElection(id);
  if (doc.status !== "open") {
    throw conflict("ELECTION_CLOSED", "Esta eleição já está encerrada.");
  }

  const isPrivileged = actor.role === "admin" || actor.role === "teacher";
  const userId = isPrivileged && input.userId?.trim() ? input.userId.trim() : actor.id;
  const name = isPrivileged && input.name?.trim() ? input.name.trim() : actor.name;
  const pitch = input.pitch.trim();

  if (!pitch) {
    throw badRequest("INVALID_PITCH", "Indica uma breve apresentação da candidatura.");
  }
  if (doc.candidates.some((item) => item.userId === userId)) {
    throw conflict("CANDIDATE_EXISTS", "Este utilizador já é candidato nesta eleição.");
  }

  const candidate: ElectionCandidate = {
    userId,
    name,
    studentNumber: input.studentNumber?.trim() || "—",
    pitch,
  };

  const updated = await getCollections().delegateElections.findOneAndUpdate(
    { _id: doc._id, status: "open" },
    { $push: { candidates: candidate }, $set: { updatedAt: new Date() } },
    { returnDocument: "after" }
  );
  if (!updated) throw conflict("ELECTION_CLOSED", "Esta eleição já está encerrada.");

  const dto = await hydrateElection(updated, actor.id);
  io.emit("election:updated", { electionId: dto.id });
  return dto;
}

/** Regista ou altera o voto único do utilizador numa eleição aberta. */
export async function voteInElection(
  id: string,
  candidateUserId: string,
  actor: RequestActor
): Promise<ElectionDto> {
  const doc = await requireElection(id);
  if (doc.status !== "open") {
    throw conflict("ELECTION_CLOSED", "Esta eleição já está encerrada.");
  }

  const validCandidate = doc.candidates.some((item) => item.userId === candidateUserId);
  if (!validCandidate) {
    throw badRequest("INVALID_CANDIDATE", "Candidato não encontrado nesta eleição.");
  }

  const now = new Date();
  await getCollections().delegateElectionVotes.updateOne(
    { electionId: doc._id, voterId: actor.id },
    {
      $set: { candidateUserId, updatedAt: now },
      $setOnInsert: {
        _id: new ObjectId(),
        electionId: doc._id,
        voterId: actor.id,
        createdAt: now,
      },
    },
    { upsert: true }
  );

  const dto = await hydrateElection(doc, actor.id);
  io.emit("election:updated", { electionId: dto.id });
  return dto;
}

/** Encerra uma eleição manualmente e atribui o papel de delegado ao vencedor. */
export async function closeElection(id: string, actor: RequestActor): Promise<ElectionDto> {
  const doc = await requireElection(id);
  if (doc.status !== "open") {
    return hydrateElection(doc, actor.id);
  }

  const closed = await finalizeElection(doc);
  return hydrateElection(closed, actor.id);
}
