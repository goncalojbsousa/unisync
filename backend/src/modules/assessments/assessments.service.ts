import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { AssessmentDoc } from "../../db/models";
import {
  findCourseUnit,
  getActiveTermId,
  getCourseUnitMap,
  isValidClassScope,
  normalizeClassScope,
} from "../../lib/academic";
import { getSemesterWeekFromDateIso, parseDateAndOptionalTime } from "../../lib/date";
import { enrolledScopeFilter, getUserEnrollments, seesAllUnits } from "../../lib/enrollments";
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

// lista as avaliacoes do semestre ativo, ordenadas por data
// docentes e admin veem todas, os alunos so as das ucs e turmas onde estao inscritos
export async function listAssessments(actor: RequestActor): Promise<AssessmentDto[]> {
  const c = getCollections();
  const termId = await getActiveTermId();

  // filtro extra para os alunos; sem inscricoes nao ha nada a mostrar
  let scope = {};
  if (!seesAllUnits(actor)) {
    const filter = enrolledScopeFilter(await getUserEnrollments(actor.id));
    if (!filter) return [];
    scope = filter;
  }

  const docs = await c.assessments
    .find({ academicTermId: termId, ...scope })
    .sort({ date: 1 })
    .toArray();
  if (docs.length === 0) return [];

  // carrega as ucs de uma vez para juntar a sigla e o nome a cada avaliacao
  const unitMap = await getCourseUnitMap(docs.map((d) => d.courseUnitId));
  return docs.map((doc) => toAssessmentDto(doc, unitMap.get(doc.courseUnitId.toHexString())));
}

// regista uma avaliacao nova, sempre com estado pending (por confirmar)
// devolve null se a uc ou a turma nao existirem
export async function createAssessment(
  input: CreateAssessmentInput,
  actor: RequestActor
): Promise<AssessmentDto | null> {
  const [courseCode = "", acronym = ""] = input.unitId.split("-");
  const unit = await findCourseUnit(courseCode, acronym);
  const classScope = normalizeClassScope(input.classScope);
  if (!unit || !isValidClassScope(unit, classScope)) return null;

  const c = getCollections();
  const termId = await getActiveTermId();

  // converte os valores do frontend para os da base de dados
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
    classScope,
    type: dbType,
    // sem titulo usa sigla e tipo, por exemplo sir, teste escrito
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

// um aluno confirma que a data esta certa
// cada aluno so conta uma vez, e uma data oficial continua oficial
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

// um aluno diz que a data esta errada: marca como contestada
// o motivo e opcional e so e guardado se o aluno escreveu alguma coisa
export async function contestAssessment(
  id: string,
  actor: RequestActor,
  reason?: string
): Promise<AssessmentDto | null> {
  const objectId = parseObjectId(id);
  if (!objectId) return null;

  const c = getCollections();
  const now = new Date();
  const trimmedReason = reason?.trim();
  const updated = await c.assessments.findOneAndUpdate(
    { _id: objectId },
    {
      $set: { status: "contested", updatedAt: now },
      $push: {
        reports: {
          userId: actor.id,
          ...(trimmedReason ? { reason: trimmedReason } : {}),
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

// procura uma avaliacao pelo id (usado nas rotas para verificar permissoes)
export async function findAssessment(id: string): Promise<AssessmentDoc | null> {
  const objectId = parseObjectId(id);
  if (!objectId) return null;
  return getCollections().assessments.findOne({ _id: objectId });
}

// o docente (ou admin) confirma a data como oficial (opcionalmente atualizando data e hora)
// a rota ja verificou o papel antes de chamar esta funcao
export async function markAssessmentOfficial(
  id: string,
  actor: RequestActor,
  schedule?: { date?: string; time?: string }
): Promise<AssessmentDto | null> {
  const objectId = parseObjectId(id);
  if (!objectId) return null;

  const c = getCollections();
  const now = new Date();
  const schedulePatch: Partial<AssessmentDoc> = {};

  if (schedule?.date) {
    const { date, hasTime } = parseDateAndOptionalTime(schedule.date, schedule.time);
    schedulePatch.date = date;
    schedulePatch.hasTime = hasTime;
    schedulePatch.weekNumber = getSemesterWeekFromDateIso(schedule.date);
  }

  const updated = await c.assessments.findOneAndUpdate(
    { _id: objectId },
    {
      $set: {
        ...schedulePatch,
        status: "official",
        officialConfirmedBy: actor.id,
        officialConfirmedAt: now,
        updatedAt: now,
      },
    },
    { returnDocument: "after" }
  );
  if (!updated) return null;

  const unit = await c.courseUnits.findOne({ _id: updated.courseUnitId });
  return toAssessmentDto(updated, unit ?? undefined);
}

// edita os campos principais de uma avaliacao (admin ou docente)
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
): Promise<AssessmentDto | null> {
  const objectId = parseObjectId(id);
  if (!objectId) return null;

  const c = getCollections();
  const existing = await c.assessments.findOne({ _id: objectId });
  if (!existing) return null;

  const unit = await c.courseUnits.findOne({ _id: existing.courseUnitId });
  const now = new Date();
  const patch: Partial<AssessmentDoc> = { updatedAt: now };

  if (input.type) {
    patch.type = mapAssessmentTypeToDb(input.type);
  }
  if (input.title?.trim()) {
    patch.title = input.title.trim();
  }
  if (input.classScope !== undefined) {
    const normalized = normalizeClassScope(input.classScope);
    if (unit && !isValidClassScope(unit, normalized)) return null;
    patch.classScope = normalized;
  }
  if (input.date) {
    const { date, hasTime } = parseDateAndOptionalTime(input.date, input.time);
    patch.date = date;
    patch.hasTime = hasTime;
    patch.weekNumber = getSemesterWeekFromDateIso(input.date);
  }
  if (input.weight !== undefined) {
    patch.weight = Math.round(input.weight);
  }
  if (input.status) {
    patch.status = input.status;
    if (input.status === "official") {
      patch.officialConfirmedBy = actor.id;
      patch.officialConfirmedAt = now;
    }
  }

  const updated = await c.assessments.findOneAndUpdate(
    { _id: objectId },
    { $set: patch },
    { returnDocument: "after" }
  );
  if (!updated) return null;

  return toAssessmentDto(updated, unit ?? undefined);
}

// apaga a avaliacao (a rota ja verificou se pode)
export async function deleteAssessment(id: string): Promise<boolean> {
  const objectId = parseObjectId(id);
  if (!objectId) return false;

  const c = getCollections();
  const result = await c.assessments.deleteOne({ _id: objectId });
  return result.deletedCount > 0;
}
