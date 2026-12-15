import type { ObjectId } from "mongodb";

export type DelegateElectionStatus = "open" | "closed";

// aluno que se candidatou a delegado
export interface ElectionCandidate {
  userId: string;
  name: string;
  studentNumber: string;
  /** texto curto de apresentacao do candidato */
  pitch: string;
}

// eleicao do delegado de um ano de um curso
export interface DelegateElectionDoc {
  _id: ObjectId;
  courseId: ObjectId;
  academicTermId: ObjectId;
  curricularYear: number;
  status: DelegateElectionStatus;
  eligibleVotersCount: number;
  deadlineAt: Date;
  /** quando foi enviado o aviso de que a eleicao esta quase a fechar */
  closingNoticeSentAt?: Date;
  candidates: ElectionCandidate[];
  winnerUserId?: string;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// voto de um aluno num candidato (um voto por aluno)
export interface DelegateElectionVoteDoc {
  _id: ObjectId;
  electionId: ObjectId;
  voterId: string;
  candidateUserId: string;
  createdAt: Date;
  updatedAt: Date;
}
