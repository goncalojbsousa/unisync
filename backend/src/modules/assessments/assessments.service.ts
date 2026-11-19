import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { AssessmentDoc } from "../../db/models";
import {
  getActiveTermId,
  getCourseUnitMap,
  normalizeClassScope,
  resolveCourseUnit,
} from "../../lib/academic";
import { getSemesterWeekFromDateIso, parseDateAndOptionalTime } from "../../lib/date";
import { parseObjectId } from "../../lib/http";
import type { RequestActor } from "../../plugins/auth.plugin";
import {
  type AssessmentDto,
  type CreateAssessmentInput,
  mapAssessmentTypeToDb,
  mapAssessmentTypeToLabel,
  mapSourceKindToDb,
  toAssessmentDto,
} from "./assessments.mapper";

export async function listAssessments(): Promise<AssessmentDto[]> {
  const c = getCollections();
  const termId = await getActiveTermId();
  const docs = await c.assessments.find({ academicTermId: termId }).sort({ date: 1 }).toArray();
  if (docs.length === 0) return [];

  const unitMap = await getCourseUnitMap(docs.map((d) => d.courseUnitId));
  return docs.map((doc) => toAssessmentDto(doc, unitMap.get(doc.courseUnitId.toHexString())));
}

export async function createAssessment(
  input: CreateAssessmentInput,
  actor: RequestActor
): Promise<AssessmentDto> {
  const c = getCollections();
  const termId = await getActiveTermId();
  const unit = await resolveCourseUnit({
    unitId: input.unitId,
    unitAcronym: input.unitAcronym,
    unitName: input.unitName,
  });

  const dbType = mapAssessmentTypeToDb(input.type);
  const typeLabel = mapAssessmentTypeToLabel(dbType);
  const { date, hasTime } = parseDateAndOptionalTime(input.date, input.time);
  const dbSourceType = mapSourceKindToDb(input.sourceKind);
  const trimmedSource = input.sourceValue.trim();

  const now = new Date();
  const doc: AssessmentDoc = {
    _id: new ObjectId(),
    courseUnitId: unit._id,
    academicTermId: termId,
    classScope: normalizeClassScope(input.classScope),
    type: dbType,
    title: input.title?.trim() || `${unit.acronym} · ${typeLabel}`,
    date,
    hasTime,
    weekNumber: getSemesterWeekFromDateIso(input.date),
    weight: Math.min(100, Math.max(1, Math.round(input.weight))),
    source: {
      type: dbSourceType,
      url: dbSourceType === "moodle_link" ? trimmedSource : undefined,
      note: dbSourceType !== "moodle_link" ? trimmedSource : undefined,
      label: trimmedSource,
    },
    status: "pending",
    createdBy: actor.id,
    confirmations: [],
    reports: [],
    createdAt: now,
    updatedAt: now,
  };

  await c.assessments.insertOne(doc);
  return toAssessmentDto(doc, unit);
}

export async function confirmAssessment(
  id: string,
  actor: RequestActor
): Promise<AssessmentDto | null> {
  const objectId = parseObjectId(id);
  if (!objectId) return null;

  const c = getCollections();
  const existing = await c.assessments.findOne({ _id: objectId });
  if (!existing) return null;

  const alreadyConfirmed = existing.confirmations.some((item) => item.userId === actor.id);
  const now = new Date();
  const nextConfirmations = alreadyConfirmed
    ? existing.confirmations
    : [...existing.confirmations, { userId: actor.id, confirmedAt: now }];

  const updated = await c.assessments.findOneAndUpdate(
    { _id: objectId },
    {
      $set: {
        status: existing.status === "official" ? "official" : "confirmed",
        confirmations: nextConfirmations,
        updatedAt: now,
      },
    },
    { returnDocument: "after" }
  );
  if (!updated) return null;

  const unit = await c.courseUnits.findOne({ _id: updated.courseUnitId });
  return toAssessmentDto(updated, unit ?? undefined);
}

export async function contestAssessment(
  id: string,
  actor: RequestActor,
  reason = "Data ou detalhes contestados por um estudante."
): Promise<AssessmentDto | null> {
  const objectId = parseObjectId(id);
  if (!objectId) return null;

  const c = getCollections();
  const now = new Date();
  const updated = await c.assessments.findOneAndUpdate(
    { _id: objectId },
    {
      $set: { status: "contested", updatedAt: now },
      $push: {
        reports: {
          userId: actor.id,
          reason: reason.trim() || "Data contestada.",
          createdAt: now,
        },
      },
    },
    { returnDocument: "after" }
  );
  if (!updated) return null;

  const unit = await c.courseUnits.findOne({ _id: updated.courseUnitId });
  return toAssessmentDto(updated, unit ?? undefined);
}

export async function deleteAssessment(id: string): Promise<boolean> {
  const objectId = parseObjectId(id);
  if (!objectId) return false;

  const c = getCollections();
  const result = await c.assessments.deleteOne({ _id: objectId });
  return result.deletedCount > 0;
}
