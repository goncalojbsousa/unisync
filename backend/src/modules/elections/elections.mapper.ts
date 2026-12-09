import type {
  CourseDoc,
  DelegateElectionDoc,
  DelegateElectionStatus,
  DelegateElectionVoteDoc,
} from "../../db/models";

export interface ElectionCandidateDto {
  userId: string;
  name: string;
  studentNumber: string;
  /** foto atual do candidato, ou null se nao tiver */
  image: string | null;
  pitch: string;
  votes?: number;
  percent?: number;
}

export interface ElectionDto {
  id: string;
  courseCode: string;
  courseName: string;
  curricularYear: number;
  status: DelegateElectionStatus;
  eligibleVotersCount: number;
  totalVotes: number;
  participationPercent: number;
  deadlineAt: string;
  candidates: ElectionCandidateDto[];
  winnerUserId?: string;
  closedAt?: string;
  myVote?: {
    candidateUserId: string;
    votedAt: string;
  };
  createdAt: string;
}

export function toElectionDto(
  doc: DelegateElectionDoc,
  course: CourseDoc | undefined,
  votes: DelegateElectionVoteDoc[],
  actorId: string,
  images: Map<string, string>
): ElectionDto {
  const totalVotes = votes.length;
  const eligible = Math.max(1, doc.eligibleVotersCount);
  const participationPercent = Math.min(100, Math.round((totalVotes / eligible) * 1000) / 10);

  const actorVote = votes.find((vote) => vote.voterId === actorId);
  const isClosed = doc.status === "closed";

  const countByCandidate = new Map<string, number>();
  if (isClosed) {
    for (const vote of votes) {
      countByCandidate.set(
        vote.candidateUserId,
        (countByCandidate.get(vote.candidateUserId) ?? 0) + 1
      );
    }
  }

  let candidates: ElectionCandidateDto[] = doc.candidates.map((candidate) => {
    if (!isClosed) {
      return {
        userId: candidate.userId,
        name: candidate.name,
        studentNumber: candidate.studentNumber,
        image: images.get(candidate.userId) ?? null,
        pitch: candidate.pitch,
      };
    }

    const candidateVotes = countByCandidate.get(candidate.userId) ?? 0;
    const percent = totalVotes > 0 ? Math.round((candidateVotes / totalVotes) * 1000) / 10 : 0;
    return {
      userId: candidate.userId,
      name: candidate.name,
      studentNumber: candidate.studentNumber,
      image: images.get(candidate.userId) ?? null,
      pitch: candidate.pitch,
      votes: candidateVotes,
      percent,
    };
  });

  if (isClosed) {
    candidates = [...candidates].sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));
  }

  return {
    id: doc._id.toHexString(),
    courseCode: course?.code ?? "EI",
    courseName: course?.name ?? "Engenharia Informática",
    curricularYear: doc.curricularYear,
    status: doc.status,
    eligibleVotersCount: doc.eligibleVotersCount,
    totalVotes,
    participationPercent,
    deadlineAt: doc.deadlineAt.toISOString(),
    candidates,
    ...(doc.winnerUserId ? { winnerUserId: doc.winnerUserId } : {}),
    ...(doc.closedAt ? { closedAt: doc.closedAt.toISOString() } : {}),
    ...(actorVote
      ? {
          myVote: {
            candidateUserId: actorVote.candidateUserId,
            votedAt: actorVote.updatedAt.toISOString(),
          },
        }
      : {}),
    createdAt: doc.createdAt.toISOString(),
  };
}
