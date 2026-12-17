import { getSemesterWeek, isInSemester } from "@unisync/shared/semester";
import type { AssessmentType, DashboardAssessment } from "$lib/dashboard/data";
import { getShortAssessmentTypeLabel, type NewProposal } from "$lib/proposals/data";
import {
  formatShortDayMonth,
  getFutureDateIso,
  toDeadlineIso,
  validateVotingDeadline,
} from "$lib/utils/dates";

export interface AssessmentCandidate {
  id: string;
  label: string;
  unitAcronym: string;
  classScope: string;
  type: AssessmentType;
  date: string;
  time: string;
}

export function buildProposalCandidates(assessments: DashboardAssessment[]): AssessmentCandidate[] {
  return assessments.map((item) => ({
    id: item.id,
    label: `${item.type} de ${item.unitAcronym} · ${formatShortDayMonth(item.date)} (Sem. ${item.week})`,
    unitAcronym: item.unitAcronym,
    classScope: item.classScope,
    type: item.type,
    date: item.date,
    time: item.time || "10:00",
  }));
}

export type ProposalFormResult = { ok: true; proposal: NewProposal } | { ok: false; error: string };

export function validateAndBuildProposal(input: {
  selectedCandidate: AssessmentCandidate | null;
  proposedDate: string;
  justification: string;
  deadlineDate: string;
  deadlineTime: string;
  quorumPercent: string;
}): ProposalFormResult {
  if (!input.selectedCandidate) {
    return { ok: false, error: "Seleciona uma avaliação para propor alteração." };
  }
  if (!input.proposedDate) {
    return { ok: false, error: "Indica a nova data proposta." };
  }
  if (!isInSemester(input.proposedDate)) {
    return {
      ok: false,
      error: "A nova data tem de estar dentro do semestre e fora da pausa letiva.",
    };
  }
  if (!input.justification.trim()) {
    return {
      ok: false,
      error: "Escreve uma breve justificação para explicar a proposta à turma.",
    };
  }
  const parsedQuorum = Number(input.quorumPercent);
  if (Number.isNaN(parsedQuorum) || parsedQuorum < 10 || parsedQuorum > 100) {
    return { ok: false, error: "O quórum mínimo deve estar entre 10% e 100%." };
  }

  const deadlineDate = input.deadlineDate || getFutureDateIso(3);
  const deadlineTime = input.deadlineTime || "18:00";
  const deadlineError = validateVotingDeadline(deadlineDate, deadlineTime, "votação");
  if (deadlineError) {
    return { ok: false, error: deadlineError };
  }

  const { id, unitAcronym, type, date, time } = input.selectedCandidate;
  const typeLabel = getShortAssessmentTypeLabel(type).toLowerCase();
  const currentWeek = getSemesterWeek(date);
  const proposedWeek = getSemesterWeek(input.proposedDate);

  return {
    ok: true,
    proposal: {
      assessmentId: id,
      title: `Mover ${typeLabel} de ${unitAcronym} da semana ${currentWeek} para a ${proposedWeek}`,
      justification: input.justification.trim(),
      proposedDate: input.proposedDate,
      proposedTime: time,
      deadlineAt: toDeadlineIso(deadlineDate, deadlineTime),
      quorumPercent: parsedQuorum,
    },
  };
}
