import type { ObjectId } from "mongodb";

// ciclo de vida de uma proposta:
// open -> (prazo acaba) -> approved, rejected ou expired (sem quorum)
// approved -> (docente decide) -> confirmed_by_teacher ou declined_by_teacher
export type ProposalStatus =
  "open" | "approved" | "rejected" | "expired" | "confirmed_by_teacher" | "declined_by_teacher";

export type ProposalVoteChoice = "for" | "against" | "abstain";

// decisao do docente sobre uma proposta aprovada pela turma
export interface ProposalTeacherDecision {
  decidedBy: string;
  approved: boolean;
  note?: string;
  decidedAt: Date;
}

// proposta para mudar a data de uma avaliacao, votada pela turma
export interface ProposalDoc {
  _id: ObjectId;
  /** avaliacao que muda de data se a proposta for aceite */
  assessmentId: ObjectId;
  courseUnitId: ObjectId;
  academicTermId: ObjectId;
  /** all para todas as turmas, ou o nome da turma */
  classScope: string;
  /** id do delegado que abriu a votacao */
  createdBy: string;
  authorName: string;
  authorRole: string;
  /** tipo da avaliacao com o texto do frontend, por exemplo teste escrito */
  assessmentType: string;
  title: string;
  justification: string;
  currentDate: Date;
  currentWeekNumber: number;
  proposedDate: Date;
  proposedWeekNumber: number;
  /** percentagem minima de alunos que tem de votar, por exemplo 50 */
  quorumPercent: number;
  /** numero de alunos que podiam votar quando a proposta foi aberta */
  eligibleVotersCount: number;
  /** quando a votacao termina */
  deadlineAt: Date;
  /** quando foi enviado o aviso de que a votacao esta quase a fechar */
  closingNoticeSentAt?: Date;
  status: ProposalStatus;
  teacherDecision?: ProposalTeacherDecision;
  createdAt: Date;
  updatedAt: Date;
}

// voto de um aluno numa proposta (um por aluno, pode ser alterado)
export interface ProposalVoteDoc {
  _id: ObjectId;
  proposalId: ObjectId;
  userId: string;
  choice: ProposalVoteChoice;
  createdAt: Date;
  updatedAt: Date;
}
