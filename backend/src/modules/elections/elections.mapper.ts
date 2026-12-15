import type {
  CourseDoc,
  DelegateElectionDoc,
  DelegateElectionStatus,
  DelegateElectionVoteDoc,
} from "../../db/models";
import { courseYearKey } from "../../lib/enrollments";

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
  /** false se quem fez o pedido não tem UCs deste curso e ano (não pode votar nem candidatar-se) */
  canParticipate: boolean;
  createdAt: string;
}

export function countVotesByCandidate(votes: DelegateElectionVoteDoc[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const { candidateUserId } of votes) {
    counts.set(candidateUserId, (counts.get(candidateUserId) ?? 0) + 1);
  }
  return counts;
}

export function toElectionDto(
  doc: DelegateElectionDoc,
  course: CourseDoc | undefined,
  votes: DelegateElectionVoteDoc[],
  actorId: string,
  images: Map<string, string>,
  actorCourseYears: Set<string>
): ElectionDto {
  const totalVotes = votes.length;
  const eligible = Math.max(1, doc.eligibleVotersCount);
  const participationPercent = Math.min(100, Math.round((totalVotes / eligible) * 1000) / 10);

  const actorVote = votes.find((vote) => vote.voterId === actorId);
  const isClosed = doc.status === "closed";

  const candidates: ElectionCandidateDto[] = doc.candidates.map((candidate) => ({
    userId: candidate.userId,
    name: candidate.name,
    studentNumber: candidate.studentNumber,
    image: images.get(candidate.userId) ?? null,
    pitch: candidate.pitch,
  }));

  // os resultados so sao conhecidos depois de a eleicao fechar
  if (isClosed) {
    const votesByCandidate = countVotesByCandidate(votes);
    for (const candidate of candidates) {
      const count = votesByCandidate.get(candidate.userId) ?? 0;
      candidate.votes = count;
      candidate.percent = totalVotes > 0 ? Math.round((count / totalVotes) * 1000) / 10 : 0;
    }
    candidates.sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));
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
    canParticipate: actorCourseYears.has(courseYearKey(doc.courseId, doc.curricularYear)),
    createdAt: doc.createdAt.toISOString(),
  };
}
