import { ObjectId } from "mongodb";
import { findCourseYearUserIds } from "../../lib/enrollments";
import { getCollections } from "../collections";
import type { DelegateElectionDoc, ElectionCandidate } from "../models";
import { TEST_ACCOUNTS } from "./fixtures.data";

// A eleição decorreu na terceira semana de aulas
const OPENED_AT = new Date("2026-09-28T09:00:00.000Z");
export const ELECTION_CLOSED_AT = new Date("2026-10-02T17:00:00.000Z");

const CANDIDATE_PITCHES: ReadonlyArray<{ email: string; pitch: string }> = [
  {
    email: "delegado@ipvc.pt",
    pitch: "Ouvir a turma e articular propostas de datas com os docentes.",
  },
  {
    email: "pedro.costa@ipvc.pt",
    pitch: "Melhorar a comunicação entre turmas e antecipar semanas críticas.",
  },
  {
    email: "joana.ribeiro@ipvc.pt",
    pitch: "Dar voz a todos e partilhar decisões com transparência.",
  },
];

// Alunos gerados que votaram, e a quem: em cada quatro votos, dois são na delegada (índice 0)
const GENERATED_VOTERS = 28;
const VOTE_PATTERN = [0, 1, 0, 2] as const;

// Cria a eleição já concluída de EI 1.º ano (mostra resultados reais em /turma)
export async function seedElections(
  courseId: ObjectId,
  termId: ObjectId,
  userIdByEmail: Map<string, string>
): Promise<void> {
  const c = getCollections();
  if ((await c.delegateElections.countDocuments({ academicTermId: termId })) > 0) return;

  const candidates = CANDIDATE_PITCHES.flatMap(({ email, pitch }): ElectionCandidate[] => {
    const userId = userIdByEmail.get(email);
    const account = TEST_ACCOUNTS.find((item) => item.email === email);
    if (!userId || !account) return [];
    return [{ userId, name: account.name, studentNumber: account.studentNumber ?? "", pitch }];
  });
  if (candidates.length < CANDIDATE_PITCHES.length) return;

  const eligibleIds = await findCourseYearUserIds(courseId, 1);
  const election: DelegateElectionDoc = {
    _id: new ObjectId(),
    courseId,
    academicTermId: termId,
    curricularYear: 1,
    status: "closed",
    eligibleVotersCount: eligibleIds.length,
    deadlineAt: ELECTION_CLOSED_AT,
    closedAt: ELECTION_CLOSED_AT,
    winnerUserId: candidates[0].userId,
    candidates,
    createdAt: OPENED_AT,
    updatedAt: ELECTION_CLOSED_AT,
  };
  await c.delegateElections.insertOne(election);

  // cada candidato vota em si próprio
  const testAccountIds = new Set(userIdByEmail.values());
  const votes = [
    ...candidates.map((candidate) => [candidate.userId, candidate.userId]),
    ...eligibleIds
      .filter((id) => !testAccountIds.has(id))
      .slice(0, GENERATED_VOTERS)
      .map((id, index) => [id, candidates[VOTE_PATTERN[index % VOTE_PATTERN.length]].userId]),
  ];
  const votedAt = new Date(ELECTION_CLOSED_AT.getTime() - 86_400_000);
  await c.delegateElectionVotes.insertMany(
    votes.map(([voterId, candidateUserId]) => ({
      _id: new ObjectId(),
      electionId: election._id,
      voterId,
      candidateUserId,
      createdAt: votedAt,
      updatedAt: votedAt,
    }))
  );

  console.log(`[seed] Eleição concluída criada com ${votes.length} votos registados.`);
}
