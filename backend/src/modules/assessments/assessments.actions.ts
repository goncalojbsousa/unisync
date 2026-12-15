import type { AssessmentDoc } from "../../db/models";
import { isEnrolledIn, seesAllUnits } from "../../lib/enrollments";
import { conflict, forbidden } from "../../lib/errors";
import type { RequestActor } from "../../plugins/auth.plugin";
import {
  type CreateNotificationInput,
  notifyEnrolledUsers,
} from "../notifications/notifications.service";
import type { AssessmentDto } from "./assessments.mapper";
import { buildSchedulePatch, requireAssessment, saveAssessment } from "./assessments.service";

// Procura a avaliação e verifica se o utilizador pode validar a data
// (datas oficiais só mudam por votação, e os alunos têm de estar inscritos)
async function requireReviewableAssessment(
  id: string,
  actor: RequestActor
): Promise<AssessmentDoc> {
  const assessment = await requireAssessment(id);
  if (assessment.status === "official") {
    throw conflict(
      "ASSESSMENT_OFFICIAL",
      "Esta data já é oficial. Para propor alteração, abre uma votação."
    );
  }
  if (
    !seesAllUnits(actor) &&
    !(await isEnrolledIn(actor.id, assessment.courseUnitId, assessment.classScope))
  ) {
    throw forbidden("Só os alunos inscritos nesta UC e turma podem validar esta avaliação.");
  }
  return assessment;
}

// Avisa a turma sem atrasar a resposta ao pedido
function notifyClass(
  assessment: AssessmentDoc,
  actor: RequestActor,
  message: Pick<CreateNotificationInput, "type" | "title" | "body">
): void {
  void notifyEnrolledUsers({
    ...message,
    courseUnitId: assessment.courseUnitId,
    classScope: assessment.classScope,
    excludeUserId: actor.id,
    prefKey: "newAssessments",
    actionLabel: "Ver avaliação",
    actionUrl: "/",
    relatedEntity: { kind: "assessment", id: assessment._id.toHexString() },
  }).catch((err) => console.error(`[notifications] Erro ao notificar ${message.type}:`, err));
}

// Um aluno confirma que a data está certa (cada aluno conta uma vez)
export async function confirmAssessment(id: string, actor: RequestActor): Promise<AssessmentDto> {
  const existing = await requireReviewableAssessment(id, actor);
  const alreadyConfirmed = existing.confirmations.some((item) => item.userId === actor.id);

  const dto = await saveAssessment(existing, {
    status: "confirmed",
    confirmations: alreadyConfirmed
      ? existing.confirmations
      : [...existing.confirmations, { userId: actor.id, confirmedAt: new Date() }],
  });

  if (existing.status === "pending") {
    notifyClass(existing, actor, {
      type: "assessment_confirmed",
      title: `${dto.unitAcronym} confirmada pela turma`,
      body: `${dto.title} passou a confirmada após validação de colegas.`,
    });
  }
  return dto;
}

// Um aluno contesta a data
export async function contestAssessment(
  id: string,
  actor: RequestActor,
  reason?: string
): Promise<AssessmentDto> {
  const existing = await requireReviewableAssessment(id, actor);
  const trimmedReason = reason?.trim();
  const report = {
    userId: actor.id,
    ...(trimmedReason ? { reason: trimmedReason } : {}),
    createdAt: new Date(),
  };

  const dto = await saveAssessment(existing, {
    status: "contested",
    reports: [...existing.reports.filter((item) => item.userId !== actor.id), report],
  });

  notifyClass(existing, actor, {
    type: "assessment_contested",
    title: `Data de ${dto.unitAcronym} contestada`,
    body: trimmedReason
      ? `${actor.name} reportou: "${trimmedReason}".`
      : `${actor.name} reportou uma possível alteração em ${dto.title}.`,
  });
  return dto;
}

// O docente ou admin confirma a data como oficial (opcionalmente atualizando data e/ou hora)
export async function markAssessmentOfficial(
  id: string,
  actor: RequestActor,
  schedule: { date?: string; time?: string } = {}
): Promise<AssessmentDto> {
  const existing = await requireAssessment(id);

  const dto = await saveAssessment(existing, {
    ...buildSchedulePatch(existing, schedule),
    status: "official",
    officialConfirmedBy: actor.id,
    officialConfirmedAt: new Date(),
  });

  notifyClass(existing, actor, {
    type: "assessment_official",
    title: `Data de ${dto.unitAcronym} é oficial`,
    body: `${actor.name} confirmou oficialmente ${dto.title} na semana ${dto.week}.`,
  });
  return dto;
}
