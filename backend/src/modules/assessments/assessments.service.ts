import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { AssessmentDoc, CourseUnitDoc } from "../../db/models";
import {
  findCourseUnit,
  getActiveTermId,
  getCourseUnitMap,
  isValidClassScope,
  normalizeClassScope,
} from "../../lib/academic";
import {
  getSemesterWeekFromDateIso,
  parseDateAndOptionalTime,
  toDateIso,
  toTimeString,
} from "../../lib/date";
import { getActorScopeFilter } from "../../lib/enrollments";
import { badRequest, notFound } from "../../lib/errors";
import { parseObjectId } from "../../lib/http";
import type { RequestActor } from "../../plugins/auth.plugin";
import { io } from "../../ws/socket";
import {
  checkAndNotifyCriticalWeek,
  notifyEnrolledUsers,
} from "../notifications/notifications.service";
import {
  type AssessmentDto,
  type CreateAssessmentInput,
  mapAssessmentTypeToDb,
  mapAssessmentTypeToLabel,
  mapSourceKindToDb,
  toAssessmentDto,
} from "./assessments.mapper";

// Carrega a UC associada (se não vier já carregada) e converte o documento em DTO
export async function hydrateAssessmentDto(
  doc: AssessmentDoc,
  unit?: CourseUnitDoc | null
): Promise<AssessmentDto> {
  const resolvedUnit =
    unit ?? (await getCollections().courseUnits.findOne({ _id: doc.courseUnitId }));
  return toAssessmentDto(doc, resolvedUnit ?? undefined);
}

// Constrói o patch de data/hora/semana preservando a data ou hora existente quando só um campo é enviado
export function buildSchedulePatch(
  existing: AssessmentDoc,
  input: { date?: string; time?: string }
): Partial<AssessmentDoc> {
  if (input.date === undefined && input.time === undefined) return {};

  const targetDateIso = input.date ?? toDateIso(existing.date);
  const targetTime =
    input.time !== undefined
      ? input.time
      : existing.hasTime
        ? toTimeString(existing.date)
        : undefined;

  const { date, hasTime } = parseDateAndOptionalTime(targetDateIso, targetTime);
  return {
    date,
    hasTime,
    weekNumber: getSemesterWeekFromDateIso(targetDateIso),
  };
}

// Procura uma avaliação pelo ID ou lança 404
export async function requireAssessment(id: string): Promise<AssessmentDoc> {
  const doc = await findAssessment(id);
  if (!doc) throw notFound("Avaliação não encontrada.");
  return doc;
}

// Procura uma avaliação pelo ID (devolve null se inválida ou inexistente)
export async function findAssessment(id: string): Promise<AssessmentDoc | null> {
  const objectId = parseObjectId(id);
  if (!objectId) return null;
  return getCollections().assessments.findOne({ _id: objectId });
}

// Lista as avaliações do semestre ativo, ordenadas por data
export async function listAssessments(actor: RequestActor): Promise<AssessmentDto[]> {
  const scope = await getActorScopeFilter(actor);
  if (!scope) return [];

  const c = getCollections();
  const termId = await getActiveTermId();
  const docs = await c.assessments
    .find({ academicTermId: termId, ...scope })
    .sort({ date: 1 })
    .toArray();
  if (docs.length === 0) return [];

  const unitMap = await getCourseUnitMap(docs.map((d) => d.courseUnitId));
  return docs.map((doc) => toAssessmentDto(doc, unitMap.get(doc.courseUnitId.toHexString())));
}

// Regista uma nova avaliação com estado inicial "pending"
export async function createAssessment(
  input: CreateAssessmentInput,
  actor: RequestActor
): Promise<AssessmentDto> {
  const [courseCode = "", acronym = ""] = input.unitId.split("-");
  const unit = await findCourseUnit(courseCode, acronym);
  const classScope = normalizeClassScope(input.classScope);
  if (!unit || !isValidClassScope(unit, classScope)) {
    throw badRequest("INVALID_UNIT", "UC ou turma inválida.");
  }

  const c = getCollections();
  const termId = await getActiveTermId();
  const dbType = mapAssessmentTypeToDb(input.type);
  const typeLabel = mapAssessmentTypeToLabel(dbType);
  const { date, hasTime } = parseDateAndOptionalTime(input.date, input.time);
  const dbSourceType = mapSourceKindToDb(input.sourceKind);
  const trimmedSource = input.sourceValue.trim();

  const now = new Date();
  const isOfficial = actor.role === "teacher";
  const doc: AssessmentDoc = {
    _id: new ObjectId(),
    courseUnitId: unit._id,
    academicTermId: termId,
    classScope,
    type: dbType,
    title: input.title?.trim() || `${unit.acronym} · ${typeLabel}`,
    date,
    hasTime,
    weekNumber: getSemesterWeekFromDateIso(input.date),
    weight: Math.round(input.weight),
    source: {
      type: dbSourceType,
      url: dbSourceType === "moodle_link" ? trimmedSource : undefined,
      note: dbSourceType !== "moodle_link" ? trimmedSource : undefined,
      label: trimmedSource,
    },
    status: isOfficial ? "official" : "pending",
    ...(isOfficial ? { officialConfirmedBy: actor.id, officialConfirmedAt: now } : {}),
    createdBy: actor.id,
    confirmations: [],
    reports: [],
    createdAt: now,
    updatedAt: now,
  };

  await c.assessments.insertOne(doc);

  void Promise.all([
    notifyEnrolledUsers({
      courseUnitId: unit._id,
      classScope,
      excludeUserId: actor.id,
      prefKey: "newAssessments",
      type: "assessment_created",
      title: `Nova avaliação de ${unit.acronym}`,
      body: `${actor.name} adicionou ${doc.title} para a semana ${doc.weekNumber}.`,
      actionLabel: "Ver calendário",
      actionUrl: "/",
      relatedEntity: { kind: "assessment", id: doc._id.toHexString() },
    }),
    checkAndNotifyCriticalWeek(unit._id, classScope, doc.weekNumber),
  ]).catch((err) => console.error("[notifications] Erro ao notificar nova avaliação:", err));

  const dto = toAssessmentDto(doc, unit);
  io.emit("assessment:created", { assessmentId: dto.id });
  return dto;
}

// Edita os campos principais de uma avaliação (docente ou admin)
export async function updateAssessment(
  id: string,
  input: {
    type?: CreateAssessmentInput["type"];
    title?: string;
    classScope?: string;
    date?: string;
    time?: string;
    weight?: number;
    status?: AssessmentDoc["status"];
  },
  actor: RequestActor
): Promise<AssessmentDto> {
  const existing = await requireAssessment(id);
  const c = getCollections();
  const unit = await c.courseUnits.findOne({ _id: existing.courseUnitId });
  const now = new Date();
  const patch: Partial<AssessmentDoc> = {
    updatedAt: now,
    ...buildSchedulePatch(existing, { date: input.date, time: input.time }),
  };

  if (input.type) patch.type = mapAssessmentTypeToDb(input.type);
  if (input.title?.trim()) patch.title = input.title.trim();
  if (input.classScope !== undefined) {
    const normalized = normalizeClassScope(input.classScope);
    if (unit && !isValidClassScope(unit, normalized)) {
      throw badRequest("INVALID_INPUT", "Turma inválida para esta UC.");
    }
    patch.classScope = normalized;
  }
  if (input.weight !== undefined) patch.weight = Math.round(input.weight);
  if (input.status) {
    patch.status = input.status;
    if (input.status === "official") {
      patch.officialConfirmedBy = actor.id;
      patch.officialConfirmedAt = now;
    }
  }

  const updated = await c.assessments.findOneAndUpdate(
    { _id: existing._id },
    { $set: patch },
    { returnDocument: "after" }
  );
  if (!updated) throw notFound("Avaliação não encontrada.");

  const dto = await hydrateAssessmentDto(updated, unit);
  io.emit("assessment:updated", { assessmentId: dto.id });
  return dto;
}

// Remove uma avaliação pelo ObjectId
export async function deleteAssessment(assessmentId: ObjectId): Promise<void> {
  await getCollections().assessments.deleteOne({ _id: assessmentId });
  io.emit("assessment:deleted", { assessmentId: assessmentId.toHexString() });
}
