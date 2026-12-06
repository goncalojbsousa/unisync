import { ObjectId } from "mongodb";
import { getCollections } from "../collections";
import type { DelegateElectionDoc, DelegateElectionVoteDoc } from "../models";

// Cria uma eleição concluída de exemplo para EI 1.º ano (mostra resultados reais em /turma)
export async function seedElections(
  courseId: ObjectId,
  termId: ObjectId,
  userIdByEmail: Map<string, string>,
  now: Date
): Promise<void> {
  const c = getCollections();
  const existingCount = await c.delegateElections.countDocuments({ academicTermId: termId });
  if (existingCount > 0) return;

  const delegateId = userIdByEmail.get("delegado@ipvc.pt");
  const pedroId = userIdByEmail.get("pedro.costa@ipvc.pt");
  const joanaId = userIdByEmail.get("joana.ribeiro@ipvc.pt");
  if (!delegateId || !pedroId || !joanaId) return;

  const electionId = new ObjectId();
  const closedAt = new Date(now.getTime() - 10 * 86_400_000);
  const createdAt = new Date(now.getTime() - 14 * 86_400_000);

  const election: DelegateElectionDoc = {
    _id: electionId,
    courseId,
    academicTermId: termId,
    curricularYear: 1,
    status: "closed",
    eligibleVotersCount: 10,
    deadlineAt: closedAt,
    closedAt,
    winnerUserId: delegateId,
    candidates: [
      {
        userId: delegateId,
        name: "Delegada Teste",
        studentNumber: "202300002",
        pitch: "Ouvir a turma e articular propostas de datas com os docentes.",
      },
      {
        userId: pedroId,
        name: "Pedro Costa",
        studentNumber: "20230112",
        pitch: "Melhorar a comunicação entre turmas e antecipar semanas críticas.",
      },
      {
        userId: joanaId,
        name: "Joana Ribeiro",
        studentNumber: "20230206",
        pitch: "Dar voz a todos e partilhar decisões com transparência.",
      },
    ],
    createdAt,
    updatedAt: closedAt,
  };

  await c.delegateElections.insertOne(election);

  const votePairs: Array<[string, string]> = [
    ["aluno@ipvc.pt", delegateId],
    ["delegado@ipvc.pt", delegateId],
    ["ines.martins@ipvc.pt", delegateId],
    ["tiago.ferreira@ipvc.pt", delegateId],
    ["rui.nogueira@ipvc.pt", delegateId],
    ["pedro.costa@ipvc.pt", pedroId],
    ["diogo.almeida@ipvc.pt", pedroId],
    ["joana.ribeiro@ipvc.pt", joanaId],
    ["sofia.mendes@ipvc.pt", joanaId],
  ];

  const votes: DelegateElectionVoteDoc[] = [];
  for (const [voterEmail, candidateUserId] of votePairs) {
    const voterId = userIdByEmail.get(voterEmail);
    if (!voterId) continue;
    votes.push({
      _id: new ObjectId(),
      electionId,
      voterId,
      candidateUserId,
      createdAt: new Date(closedAt.getTime() - 3_600_000),
      updatedAt: new Date(closedAt.getTime() - 3_600_000),
    });
  }

  if (votes.length > 0) {
    await c.delegateElectionVotes.insertMany(votes);
  }

  console.log(`[seed] Eleição concluída criada com ${votes.length} votos registados.`);
}
