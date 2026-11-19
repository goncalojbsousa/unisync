import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { ProposalDoc, ProposalVoteChoice, ProposalVoteDoc } from "../../db/models";
import {
  getActiveTermId,
  getCourseUnitMap,
  normalizeClassScope,
  resolveCourseUnit,
} from "../../lib/academic";
import { getSemesterWeekFromDateIso, parseUtcDateTime } from "../../lib/date";
import { parseObjectId } from "../../lib/http";
import type { RequestActor } from "../../plugins/auth.plugin";
import {
  type CreateProposalInput,
  getShortTypeLabel,
  type ProposalDto,
  toProposalDto,
} from "./proposals.mapper";

export async function listProposals(actor: RequestActor): Promise<ProposalDto[]> {
  const c = getCollections();
  const termId = await getActiveTermId();
  const docs = await c.proposals.find({ academicTermId: termId }).sort({ createdAt: -1 }).toArray();
  if (docs.length === 0) return [];

  const proposalIds = docs.map((d) => d._id);
  const [unitMap, votes] = await Promise.all([
    getCourseUnitMap(docs.map((d) => d.courseUnitId)),
    c.proposalVotes.find({ proposalId: { $in: proposalIds } }).toArray(),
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
      actor.id
    )
  );
}

export async function createProposal(
  input: CreateProposalInput,
  actor: RequestActor
): Promise<ProposalDto> {
  const c = getCollections();
  const termId = await getActiveTermId();
  const unit = await resolveCourseUnit({
    unitAcronym: input.unitAcronym,
    unitName: input.unitName,
  });

  const currentWeek = getSemesterWeekFromDateIso(input.currentDate);
  const proposedWeek = getSemesterWeekFromDateIso(input.proposedDate);
  const assessmentId =
    (input.assessmentId ? parseObjectId(input.assessmentId) : null) ?? new ObjectId();

  const now = new Date();
  const title =
    input.title?.trim() ||
    `Mover ${getShortTypeLabel(input.assessmentType)} de ${unit.acronym} da semana ${currentWeek} para a ${proposedWeek}`;

  const doc: ProposalDoc = {
    _id: new ObjectId(),
    assessmentId,
    courseUnitId: unit._id,
    academicTermId: termId,
    classScope: normalizeClassScope(input.classScope),
    createdBy: actor.id,
    authorName: input.authorName?.trim() || actor.name,
    authorRole: actor.role === "delegate" ? "Delegada" : "Estudante",
    assessmentType: input.assessmentType,
    title,
    justification: input.justification.trim(),
    currentDate: parseUtcDateTime(input.currentDate, input.currentTime || "10:00"),
    currentWeekNumber: currentWeek,
    proposedDate: parseUtcDateTime(input.proposedDate, input.proposedTime || "10:00"),
    proposedWeekNumber: proposedWeek,
    quorumPercent: Math.min(100, Math.max(10, Math.round(input.quorumPercent ?? 50))),
    eligibleVotersCount: 42,
    deadlineAt: parseUtcDateTime(input.deadlineDate, input.deadlineTime || "18:00"),
    status: "open",
    createdAt: now,
    updatedAt: now,
  };

  await c.proposals.insertOne(doc);

  const initialVote: ProposalVoteDoc = {
    _id: new ObjectId(),
    proposalId: doc._id,
    userId: actor.id,
    choice: "for",
    createdAt: now,
    updatedAt: now,
  };
  await c.proposalVotes.insertOne(initialVote);

  return toProposalDto(doc, unit, [initialVote], actor.id);
}

export async function voteOnProposal(
  id: string,
  choice: ProposalVoteChoice,
  actor: RequestActor
): Promise<ProposalDto | null> {
  const proposalId = parseObjectId(id);
  if (!proposalId) return null;

  const c = getCollections();
  const existing = await c.proposals.findOne({ _id: proposalId });
  if (!existing) return null;

  if (existing.status === "open") {
    const now = new Date();
    await c.proposalVotes.updateOne(
      { proposalId, userId: actor.id },
      {
        $set: { choice, updatedAt: now },
        $setOnInsert: { _id: new ObjectId(), proposalId, userId: actor.id, createdAt: now },
      },
      { upsert: true }
    );
    await c.proposals.updateOne({ _id: proposalId }, { $set: { updatedAt: now } });
  }

  const [updated, unit, votes] = await Promise.all([
    c.proposals.findOne({ _id: proposalId }),
    c.courseUnits.findOne({ _id: existing.courseUnitId }),
    c.proposalVotes.find({ proposalId }).toArray(),
  ]);

  if (!updated) return null;
  return toProposalDto(updated, unit ?? undefined, votes, actor.id);
}

export async function deleteProposal(id: string): Promise<boolean> {
  const proposalId = parseObjectId(id);
  if (!proposalId) return false;

  const c = getCollections();
  const result = await c.proposals.deleteOne({ _id: proposalId });
  if (result.deletedCount > 0) {
    await c.proposalVotes.deleteMany({ proposalId });
    return true;
  }
  return false;
}
