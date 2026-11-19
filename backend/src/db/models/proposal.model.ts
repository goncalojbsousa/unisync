import type { ObjectId } from "mongodb";

export type ProposalStatus =
  "open" | "approved" | "rejected" | "expired" | "confirmed_by_teacher" | "declined_by_teacher";

export type ProposalVoteChoice = "for" | "against" | "abstain";

export interface ProposalTeacherDecision {
  decidedBy: string;
  approved: boolean;
  note?: string;
  decidedAt: Date;
}

export interface ProposalDoc {
  _id: ObjectId;
  assessmentId: ObjectId;
  courseUnitId: ObjectId;
  academicTermId: ObjectId;
  /** "all" ou turma específica (ex.: "Turma A") */
  classScope: string;
  /** Delegado que abriu a votação */
  createdBy: string;
  authorName?: string;
  authorRole?: string;
  assessmentType?: string;
  title: string;
  justification: string;
  currentDate: Date;
  currentWeekNumber: number;
  proposedDate: Date;
  proposedWeekNumber: number;
  /** Percentagem mínima de participação (ex.: 50) */
  quorumPercent: number;
  /** Número de estudantes elegíveis no momento da abertura */
  eligibleVotersCount: number;
  deadlineAt: Date;
  status: ProposalStatus;
  teacherDecision?: ProposalTeacherDecision;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProposalVoteDoc {
  _id: ObjectId;
  proposalId: ObjectId;
  userId: string;
  choice: ProposalVoteChoice;
  createdAt: Date;
  updatedAt: Date;
}
