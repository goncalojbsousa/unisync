import { getCollections } from "../../db/collections";
import type { ProposalDoc } from "../../db/models";
import { conflict } from "../../lib/errors";
import type { RequestActor } from "../../plugins/auth.plugin";
import { io } from "../../ws/socket";
import { notifyEnrolledUsers } from "../notifications/notifications.service";
import { finalizeOpenProposal } from "./proposals.lifecycle";
import type { ProposalDto } from "./proposals.mapper";
import { getProposalDto } from "./proposals.service";

// Encerra manualmente uma votação aberta (admin), apurando o resultado com os votos atuais
export async function closeProposal(
  proposal: ProposalDoc,
  actor: RequestActor
): Promise<ProposalDto> {
  await finalizeOpenProposal(proposal, actor.id);
  return getProposalDto(proposal._id, actor.id);
}

// Guarda a decisão do docente; se aprovar, atualiza data/hora/semana da avaliação e marca-a oficial
export async function decideProposal(
  proposal: ProposalDoc,
  approved: boolean,
  note: string | undefined,
  actor: RequestActor
): Promise<ProposalDto> {
  const c = getCollections();
  const now = new Date();
  const trimmedNote = note?.trim();

  // o filtro pelo estado impede duas decisões em simultâneo
  const result = await c.proposals.updateOne(
    { _id: proposal._id, status: "approved" },
    {
      $set: {
        status: approved ? "confirmed_by_teacher" : "declined_by_teacher",
        teacherDecision: {
          decidedBy: actor.id,
          approved,
          decidedAt: now,
          ...(trimmedNote ? { note: trimmedNote } : {}),
        },
        updatedAt: now,
      },
    }
  );
  if (result.matchedCount === 0) {
    throw conflict("ALREADY_DECIDED", "Esta proposta já não pode ser decidida.");
  }

  if (approved) {
    await c.assessments.updateOne(
      { _id: proposal.assessmentId },
      {
        $set: {
          date: proposal.proposedDate,
          hasTime: true,
          weekNumber: proposal.proposedWeekNumber,
          status: "official",
          officialConfirmedBy: actor.id,
          officialConfirmedAt: now,
          updatedAt: now,
        },
      }
    );
  }

  const dto = await getProposalDto(proposal._id, actor.id);

  void notifyEnrolledUsers({
    courseUnitId: proposal.courseUnitId,
    classScope: proposal.classScope,
    excludeUserId: actor.id,
    prefKey: "classVotes",
    type: "proposal_closed",
    title: approved
      ? `Proposta de ${dto.unitAcronym} aprovada pelo docente`
      : `Proposta de ${dto.unitAcronym} recusada pelo docente`,
    body: trimmedNote
      ? `${actor.name}: "${trimmedNote}"`
      : approved
        ? `A nova data proposta em ${dto.unitAcronym} foi confirmada oficialmente.`
        : `A data original em ${dto.unitAcronym} mantém-se inalterada.`,
    actionLabel: "Ver proposta",
    actionUrl: "/avaliacoes",
    relatedEntity: { kind: "proposal", id: proposal._id.toHexString() },
  }).catch((err) => console.error("[notifications] Erro ao notificar decisão docente:", err));

  io.emit("proposal:closed", {
    proposalId: dto.id,
    status: dto.status,
  });

  if (approved) {
    io.emit("assessment:updated", {
      assessmentId: proposal.assessmentId.toHexString(),
    });
  }

  return dto;
}
