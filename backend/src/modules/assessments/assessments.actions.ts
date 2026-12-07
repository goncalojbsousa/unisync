import { getCollections } from "../../db/collections";
import { isEnrolledIn, seesAllUnits } from "../../lib/enrollments";
import { conflict, forbidden, notFound } from "../../lib/errors";
import type { RequestActor } from "../../plugins/auth.plugin";
import { io } from "../../ws/socket";
import { notifyEnrolledUsers } from "../notifications/notifications.service";
import type { AssessmentDto } from "./assessments.mapper";
import { buildSchedulePatch, hydrateAssessmentDto, requireAssessment } from "./assessments.service";

async function assertCanActOnAssessment(
  actor: RequestActor,
  courseUnitId: Parameters<typeof isEnrolledIn>[1],
  classScope: string
): Promise<void> {
  if (seesAllUnits(actor)) return;
  const enrolled = await isEnrolledIn(actor.id, courseUnitId, classScope);
  if (!enrolled) {
    throw forbidden("Só os alunos inscritos nesta UC e turma podem validar esta avaliação.");
  }
}

// Um aluno confirma que a data está certa (cada aluno conta uma vez; datas oficiais não precisam de confirmação)
export async function confirmAssessment(id: string, actor: RequestActor): Promise<AssessmentDto> {
  const existing = await requireAssessment(id);
  if (existing.status === "official") {
    throw conflict(
      "ASSESSMENT_OFFICIAL",
      "Esta data já é oficial. Para propor alteração, abre uma votação."
    );
  }
  await assertCanActOnAssessment(actor, existing.courseUnitId, existing.classScope);

  const alreadyConfirmed = existing.confirmations.some((item) => item.userId === actor.id);
  const now = new Date();
  const nextConfirmations = alreadyConfirmed
    ? existing.confirmations
    : [...existing.confirmations, { userId: actor.id, confirmedAt: now }];

  const updated = await getCollections().assessments.findOneAndUpdate(
    { _id: existing._id },
    {
      $set: {
        status: "confirmed",
        confirmations: nextConfirmations,
        updatedAt: now,
      },
    },
    { returnDocument: "after" }
  );
  if (!updated) throw notFound("Avaliação não encontrada.");

  const dto = await hydrateAssessmentDto(updated);

  if (existing.status === "pending" && updated.status === "confirmed") {
    void notifyEnrolledUsers({
      courseUnitId: updated.courseUnitId,
      classScope: updated.classScope,
      excludeUserId: actor.id,
      prefKey: "newAssessments",
      type: "assessment_confirmed",
      title: `${dto.unitAcronym} confirmada pela turma`,
      body: `${dto.title} passou a confirmada após validação de colegas.`,
      actionLabel: "Ver avaliação",
      actionUrl: "/",
      relatedEntity: { kind: "assessment", id: updated._id.toHexString() },
    }).catch((err) => console.error("[notifications] Erro ao notificar confirmação:", err));
  }

  io.emit("assessment:updated", { assessmentId: dto.id });
  return dto;
}

// Um aluno contesta a data (datas oficiais só podem ser alteradas via votação)
export async function contestAssessment(
  id: string,
  actor: RequestActor,
  reason?: string
): Promise<AssessmentDto> {
  const existing = await requireAssessment(id);
  if (existing.status === "official") {
    throw conflict(
      "ASSESSMENT_OFFICIAL",
      "Esta data já é oficial. Para propor alteração, abre uma votação."
    );
  }
  await assertCanActOnAssessment(actor, existing.courseUnitId, existing.classScope);

  const now = new Date();
  const trimmedReason = reason?.trim();
  const report = {
    userId: actor.id,
    ...(trimmedReason ? { reason: trimmedReason } : {}),
    createdAt: now,
  };
  const nextReports = [...existing.reports.filter((item) => item.userId !== actor.id), report];

  const updated = await getCollections().assessments.findOneAndUpdate(
    { _id: existing._id },
    {
      $set: {
        status: "contested",
        reports: nextReports,
        updatedAt: now,
      },
    },
    { returnDocument: "after" }
  );
  if (!updated) throw notFound("Avaliação não encontrada.");

  const dto = await hydrateAssessmentDto(updated);

  void notifyEnrolledUsers({
    courseUnitId: updated.courseUnitId,
    classScope: updated.classScope,
    excludeUserId: actor.id,
    prefKey: "newAssessments",
    type: "assessment_contested",
    title: `Data de ${dto.unitAcronym} contestada`,
    body: trimmedReason
      ? `${actor.name} reportou: "${trimmedReason}".`
      : `${actor.name} reportou uma possível alteração em ${dto.title}.`,
    actionLabel: "Ver avaliação",
    actionUrl: "/",
    relatedEntity: { kind: "assessment", id: updated._id.toHexString() },
  }).catch((err) => console.error("[notifications] Erro ao notificar contestação:", err));

  io.emit("assessment:updated", { assessmentId: dto.id });
  return dto;
}

// O docente ou admin confirma a data como oficial (opcionalmente atualizando data e/ou hora)
export async function markAssessmentOfficial(
  id: string,
  actor: RequestActor,
  schedule?: { date?: string; time?: string }
): Promise<AssessmentDto> {
  const existing = await requireAssessment(id);
  const now = new Date();
  const schedulePatch = schedule ? buildSchedulePatch(existing, schedule) : {};

  const updated = await getCollections().assessments.findOneAndUpdate(
    { _id: existing._id },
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
  if (!updated) throw notFound("Avaliação não encontrada.");

  const dto = await hydrateAssessmentDto(updated);

  void notifyEnrolledUsers({
    courseUnitId: updated.courseUnitId,
    classScope: updated.classScope,
    excludeUserId: actor.id,
    prefKey: "newAssessments",
    type: "assessment_official",
    title: `Data de ${dto.unitAcronym} é oficial`,
    body: `${actor.name} confirmou oficialmente ${dto.title} na semana ${updated.weekNumber}.`,
    actionLabel: "Ver avaliação",
    actionUrl: "/",
    relatedEntity: { kind: "assessment", id: updated._id.toHexString() },
  }).catch((err) => console.error("[notifications] Erro ao notificar data oficial:", err));

  io.emit("assessment:updated", { assessmentId: dto.id });
  return dto;
}
