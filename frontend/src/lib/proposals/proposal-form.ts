import type { AssessmentType, DashboardAssessment } from "$lib/dashboard/data";
import { createNewProposal, formatShortProposalDate, type ProposalItem } from "$lib/proposals/data";

export interface AssessmentCandidate {
  id: string;
  label: string;
  unitAcronym: string;
  unitName: string;
  classScope: string;
  type: AssessmentType;
  date: string;
  time: string;
}

export const FALLBACK_CANDIDATES: AssessmentCandidate[] = [
  {
    id: "fallback-sir",
    label: "Teste escrito de SIR · 10 nov. (Sem. 9)",
    unitAcronym: "SIR",
    unitName: "Sistemas de Informação em Rede",
    classScope: "Turma A",
    type: "Teste escrito",
    date: "2025-11-10",
    time: "10:00",
  },
  {
    id: "fallback-redes",
    label: "Teste prático de Redes · 12 nov. (Sem. 9)",
    unitAcronym: "RC",
    unitName: "Redes de Computadores",
    classScope: "Turma A",
    type: "Teste prático",
    date: "2025-11-12",
    time: "14:00",
  },
  {
    id: "fallback-bd",
    label: "Teste escrito de Bases de Dados · 13 nov. (Sem. 9)",
    unitAcronym: "BD",
    unitName: "Bases de Dados",
    classScope: "Turma B",
    type: "Teste escrito",
    date: "2025-11-13",
    time: "09:00",
  },
];

export function buildProposalCandidates(assessments: DashboardAssessment[]): AssessmentCandidate[] {
  if (assessments.length === 0) return FALLBACK_CANDIDATES;
  return assessments.map((item) => ({
    id: item.id,
    label: `${item.type} de ${item.unitAcronym} · ${formatShortProposalDate(item.date)} (Sem. ${item.week})`,
    unitAcronym: item.unitAcronym,
    unitName: item.unitName,
    classScope: item.classScope,
    type: item.type,
    date: item.date,
    time: item.time || "10:00",
  }));
}

export type ProposalFormResult =
  { ok: true; proposal: ProposalItem } | { ok: false; error: string };

export function validateAndBuildProposal(input: {
  selectedCandidate: AssessmentCandidate | null;
  proposedDate: string;
  justification: string;
  deadlineDate: string;
  deadlineTime: string;
  quorumPercent: string;
  authorName: string;
}): ProposalFormResult {
  if (!input.selectedCandidate) {
    return { ok: false, error: "Seleciona uma avaliação para propor alteração." };
  }
  if (!input.proposedDate) {
    return { ok: false, error: "Indica a nova data proposta." };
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

  return {
    ok: true,
    proposal: createNewProposal({
      assessmentId: input.selectedCandidate.id,
      unitAcronym: input.selectedCandidate.unitAcronym,
      unitName: input.selectedCandidate.unitName,
      classScope: input.selectedCandidate.classScope,
      assessmentType: input.selectedCandidate.type,
      currentDate: input.selectedCandidate.date,
      currentTime: input.selectedCandidate.time,
      proposedDate: input.proposedDate,
      proposedTime: input.selectedCandidate.time,
      justification: input.justification,
      deadlineDate: input.deadlineDate || "2025-11-07",
      deadlineTime: input.deadlineTime || "18:00",
      quorumPercent: parsedQuorum,
      authorName: input.authorName || "Delegada",
    }),
  };
}
