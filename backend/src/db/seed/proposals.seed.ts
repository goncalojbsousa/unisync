import { ObjectId } from "mongodb";
import { getCollections } from "../collections";
import type { CourseUnitDoc, ProposalDoc, ProposalVoteChoice } from "../models";
import type { SeedAssessmentIds } from "./assessments.seed";

async function seedVotes(
  proposalId: ObjectId,
  counts: { for: number; against: number; abstain: number },
  voterPrefix: string,
  now: Date
) {
  const choices: ProposalVoteChoice[] = [
    ...Array<ProposalVoteChoice>(counts.for).fill("for"),
    ...Array<ProposalVoteChoice>(counts.against).fill("against"),
    ...Array<ProposalVoteChoice>(counts.abstain).fill("abstain"),
  ];
  await getCollections().proposalVotes.insertMany(
    choices.map((choice, idx) => ({
      _id: new ObjectId(),
      proposalId,
      userId: `${voterPrefix}-${idx + 1}`,
      choice,
      createdAt: now,
      updatedAt: now,
    }))
  );
}

// Cria três propostas de exemplo: aberta (MD), aprovada a aguardar docente (ASC) e confirmada (AED)
export async function seedProposals(
  termId: ObjectId,
  unitByAcronym: Map<string, CourseUnitDoc>,
  ids: SeedAssessmentIds,
  userIdByEmail: Map<string, string>,
  now: Date
): Promise<void> {
  const c = getCollections();
  const existingCount = await c.proposals.countDocuments({ academicTermId: termId });
  if (existingCount > 0) return;

  // em producao nao ha contas de teste
  const delegateId = userIdByEmail.get("delegado@ipvc.pt") ?? "seed-delegate";
  const mdUnit = unitByAcronym.get("MD");
  const aedUnit = unitByAcronym.get("AED");
  const ascUnit = unitByAcronym.get("ASC");

  if (mdUnit) {
    const openProposalId = new ObjectId();
    const openProposal: ProposalDoc = {
      _id: openProposalId,
      assessmentId: ids.mdAssessmentId,
      courseUnitId: mdUnit._id,
      academicTermId: termId,
      classScope: "all",
      createdBy: delegateId,
      authorName: "Delegada Teste",
      authorRole: "Delegado(a)",
      assessmentType: "Teste escrito",
      title: "Mover o teste de MD da semana 9 para a 10",
      justification:
        "Temos quatro avaliações na semana 9 (AM, AED, ASC e MD). A semana 10 está mais leve e dá margem para preparar melhor o teste.",
      currentDate: new Date("2025-11-14T11:00:00.000Z"),
      currentWeekNumber: 9,
      proposedDate: new Date("2025-11-21T11:00:00.000Z"),
      proposedWeekNumber: 10,
      quorumPercent: 50,
      eligibleVotersCount: 42,
      deadlineAt: new Date(Date.now() + 2 * 86_400_000),
      status: "open",
      createdAt: now,
      updatedAt: now,
    };
    await c.proposals.insertOne(openProposal);
    await seedVotes(openProposalId, { for: 16, against: 4, abstain: 2 }, "seed-voter", now);
  }

  if (ascUnit) {
    const approvedProposalId = new ObjectId();
    const approvedProposal: ProposalDoc = {
      _id: approvedProposalId,
      assessmentId: ids.ascAssessmentId,
      courseUnitId: ascUnit._id,
      academicTermId: termId,
      classScope: "all",
      createdBy: delegateId,
      authorName: "Delegada Teste",
      authorRole: "Delegado(a)",
      assessmentType: "Entrega de projeto",
      title: "Adiar a entrega de ASC da semana 9 para a 10",
      justification:
        "A entrega coincide na mesma semana com os testes de AM, AED e MD. A turma aprovou passar para 20 de novembro.",
      currentDate: new Date("2025-11-13T23:59:00.000Z"),
      currentWeekNumber: 9,
      proposedDate: new Date("2025-11-20T23:59:00.000Z"),
      proposedWeekNumber: 10,
      quorumPercent: 50,
      eligibleVotersCount: 42,
      deadlineAt: new Date(now.getTime() - 12 * 3_600_000),
      status: "approved",
      createdAt: new Date(now.getTime() - 3 * 86_400_000),
      updatedAt: new Date(now.getTime() - 12 * 3_600_000),
    };
    await c.proposals.insertOne(approvedProposal);
    await seedVotes(
      approvedProposalId,
      { for: 26, against: 3, abstain: 2 },
      "seed-approved-voter",
      now
    );
  }

  if (aedUnit) {
    const closedProposalId = new ObjectId();
    const closedProposal: ProposalDoc = {
      _id: closedProposalId,
      assessmentId: ids.aedAssessmentId,
      courseUnitId: aedUnit._id,
      academicTermId: termId,
      classScope: "all",
      createdBy: delegateId,
      authorName: "Delegada Teste",
      authorRole: "Delegado(a)",
      assessmentType: "Entrega de projeto",
      title: "Adiar a entrega do projeto de AED para a semana 7",
      justification:
        "Coincidia com entregas laboratoriais na semana 6. O adiamento permitiu concluir os testes em laboratório.",
      currentDate: new Date("2025-10-23T23:59:00.000Z"),
      currentWeekNumber: 6,
      proposedDate: new Date("2025-10-30T23:59:00.000Z"),
      proposedWeekNumber: 7,
      quorumPercent: 50,
      eligibleVotersCount: 42,
      deadlineAt: new Date("2025-10-19T18:00:00.000Z"),
      status: "confirmed_by_teacher",
      teacherDecision: {
        decidedBy: "seed-teacher",
        approved: true,
        note: "Nova data confirmada pelo docente para 30 de outubro.",
        decidedAt: now,
      },
      createdAt: new Date(now.getTime() - 7 * 86_400_000),
      updatedAt: new Date(now.getTime() - 6 * 86_400_000),
    };
    await c.proposals.insertOne(closedProposal);
    await seedVotes(
      closedProposalId,
      { for: 28, against: 3, abstain: 2 },
      "seed-closed-voter",
      now
    );
  }

  console.log("[seed] 3 propostas e votos predefinidos criados.");
}
