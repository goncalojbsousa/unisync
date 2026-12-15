import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { DelegateElectionDoc, ElectionCandidate } from "../../db/models";
import { getActiveTermId } from "../../lib/academic";
import { assertValidVotingDeadline, getClosingNoticeLimit } from "../../lib/date";
import { courseYearKey, findCourseYearUserIds, getUserCourseYears } from "../../lib/enrollments";
import { badRequest, conflict, forbidden, notFound } from "../../lib/errors";
import { parseObjectId } from "../../lib/http";
import { findUserImages } from "../../lib/users";
import { hasRole, type RequestActor } from "../../plugins/auth.plugin";
import { io } from "../../ws/socket";
import { notifyUsers } from "../notifications/notifications.service";
import { closeExpiredElections, finalizeElection } from "./elections.lifecycle";
import { type ElectionDto, toElectionDto } from "./elections.mapper";

export interface CreateElectionInput {
  courseCode: string;
  curricularYear: number;
  /** instante ISO, já convertido da hora local de quem abre a eleição */
  deadlineAt: string;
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
  const [course, votes, images, courseYears] = await Promise.all([
    collections.courses.findOne({ _id: doc.courseId }),
    collections.delegateElectionVotes.find({ electionId: doc._id }).toArray(),
    findUserImages(doc.candidates.map((candidate) => candidate.userId)),
    getUserCourseYears(actorId),
  ]);
  return toElectionDto(doc, course ?? undefined, votes, actorId, images, courseYears);
}

async function requireElection(id: string): Promise<DelegateElectionDoc> {
  const objectId = parseObjectId(id);
  if (!objectId) throw notFound("Eleição não encontrada.");
  await closeExpiredElections();
  const doc = await getCollections().delegateElections.findOne({ _id: objectId });
  if (!doc) throw notFound("Eleição não encontrada.");
  return doc;
}

async function requireOpenElection(id: string): Promise<DelegateElectionDoc> {
  const doc = await requireElection(id);
  if (doc.status !== "open") throw electionClosed();
  return doc;
}

function electionClosed() {
  return conflict("ELECTION_CLOSED", "Esta eleição já está encerrada.");
}

/** Só vota ou se candidata quem tem UCs do curso e ano da eleição. */
async function belongsToElection(doc: DelegateElectionDoc, userId: string): Promise<boolean> {
  const courseYears = await getUserCourseYears(userId);
  return courseYears.has(courseYearKey(doc.courseId, doc.curricularYear));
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
  const [courses, allVotes, images, courseYears] = await Promise.all([
    collections.courses.find({ _id: { $in: courseIds } }).toArray(),
    collections.delegateElectionVotes
      .find({ electionId: { $in: docs.map((doc) => doc._id) } })
      .toArray(),
    findUserImages(docs.flatMap((doc) => doc.candidates.map((candidate) => candidate.userId))),
    getUserCourseYears(actor.id),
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
      images,
      courseYears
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

  const deadlineAt = assertValidVotingDeadline(input.deadlineAt, "eleição");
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

  const voterIds = await findCourseYearUserIds(course._id, input.curricularYear);
  if (candidates.some((candidate) => !voterIds.includes(candidate.userId))) {
    throw badRequest("INVALID_CANDIDATE", "Os candidatos têm de ser alunos deste curso e ano.");
  }
  const doc: DelegateElectionDoc = {
    _id: new ObjectId(),
    courseId: course._id,
    academicTermId: termId,
    curricularYear: input.curricularYear,
    status: "open",
    eligibleVotersCount: Math.max(1, voterIds.length),
    deadlineAt,
    // numa eleição curta o aviso de abertura já chega
    ...(deadlineAt <= getClosingNoticeLimit() ? { closingNoticeSentAt: now } : {}),
    candidates,
    createdAt: now,
    updatedAt: now,
  };

  await collections.delegateElections.insertOne(doc);

  void notifyUsers({
    userIds: voterIds.filter((id) => id !== actor.id),
    prefKey: "classVotes",
    type: "election_opened",
    title: `Eleição do delegado aberta (${course.code} · ${input.curricularYear}.º ano)`,
    body: "Já podes escolher quem vai representar a turma neste semestre.",
    actionLabel: "Votar agora",
    actionUrl: "/turma",
    relatedEntity: { kind: "election", id: doc._id.toHexString() },
  }).catch((err) => console.error("[elections] Erro ao notificar abertura:", err));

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
  const doc = await requireOpenElection(id);
  const isPrivileged = hasRole(actor, "admin", "teacher");
  const userId = isPrivileged && input.userId?.trim() ? input.userId.trim() : actor.id;
  const name = isPrivileged && input.name?.trim() ? input.name.trim() : actor.name;
  const pitch = input.pitch.trim();

  if (!pitch) {
    throw badRequest("INVALID_PITCH", "Indica uma breve apresentação da candidatura.");
  }
  if (doc.candidates.some((item) => item.userId === userId)) {
    throw conflict("CANDIDATE_EXISTS", "Este utilizador já é candidato nesta eleição.");
  }
  if (!(await belongsToElection(doc, userId))) {
    throw forbidden("Só os alunos deste curso e ano se podem candidatar.");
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
  if (!updated) throw electionClosed();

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
  const doc = await requireOpenElection(id);
  if (!(await belongsToElection(doc, actor.id))) {
    throw forbidden("Só os alunos deste curso e ano podem votar.");
  }
  if (!doc.candidates.some((item) => item.userId === candidateUserId)) {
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
  const closed = doc.status === "open" ? await finalizeElection(doc) : doc;
  return hydrateElection(closed, actor.id);
}
