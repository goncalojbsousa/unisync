import type { ObjectId } from "mongodb";

export type DelegateElectionStatus = "open" | "closed";

export interface ElectionCandidate {
  userId: string;
  name: string;
  studentNumber: string;
  pitch: string;
}

export interface DelegateElectionDoc {
  _id: ObjectId;
  courseId: ObjectId;
  academicTermId: ObjectId;
  curricularYear: number;
  status: DelegateElectionStatus;
  eligibleVotersCount: number;
  deadlineAt: Date;
  candidates: ElectionCandidate[];
  winnerUserId?: string;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface DelegateElectionVoteDoc {
  _id: ObjectId;
  electionId: ObjectId;
  voterId: string;
  candidateUserId: string;
  createdAt: Date;
  updatedAt: Date;
}
