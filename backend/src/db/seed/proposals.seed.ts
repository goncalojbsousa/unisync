import { getSemesterWeek } from "@unisync/shared/semester";
import { ObjectId } from "mongodb";
import { toDateIso } from "../../lib/date";
import { countEnrolled } from "../../lib/enrollments";
import { getCollections } from "../collections";
import type { CourseUnitDoc, ProposalVoteChoice } from "../models";
import { findSeedStudentIds, findSeedTeacherId } from "./assessments.seed";
import { buildSampleProposals, type SeedProposalFixture } from "./fixtures.data";

// Votos de alunos inscritos na UC, segundo as percentagens do exemplo
async function seedVotes(
  proposalId: ObjectId,
  voterIds: string[],
  eligibleCount: number,
  proposal: SeedProposalFixture
): Promise<void> {
  const choices = (["for", "against", "abstain"] as const).flatMap((choice) =>
    Array<ProposalVoteChoice>(Math.round((eligibleCount * proposal.votes[choice]) / 100)).fill(
      choice
    )
  );
  const votedAt = new Date(proposal.createdAt.getTime() + 3_600_000);
  await getCollections().proposalVotes.insertMany(
    choices.slice(0, voterIds.length).map((choice, index) => ({
      _id: new ObjectId(),
      proposalId,
      userId: voterIds[index],
      choice,
      createdAt: votedAt,
      updatedAt: votedAt,
    }))
  );
}

// Uma proposta por decidir só faz sentido enquanto a avaliação não aconteceu
function isStillRelevant(proposal: SeedProposalFixture, now: Date): boolean {
  if (proposal.decision) return true;
  return proposal.currentDate > now && proposal.currentDate > proposal.deadlineAt;
}

// Cria as propostas de exemplo e os respetivos votos (se o semestre ainda não tiver nenhuma)
export async function seedProposals(
  termId: ObjectId,
  unitByAcronym: Map<string, CourseUnitDoc>,
  userIdByEmail: Map<string, string>,
  now: Date
): Promise<void> {
  const c = getCollections();
  if ((await c.proposals.countDocuments({ academicTermId: termId })) > 0) return;

  const delegateId = userIdByEmail.get("delegado@ipvc.pt");
  const pedroId = userIdByEmail.get("pedro.costa@ipvc.pt");
  if (!delegateId || !pedroId) return;

  let insertedTotal = 0;
  for (const item of buildSampleProposals(now)) {
    const unit = unitByAcronym.get(item.acronym);
    const assessment =
      unit &&
      (await c.assessments.findOne({
        academicTermId: termId,
        courseUnitId: unit._id,
        title: item.assessmentTitle,
      }));
    if (!assessment || !isStillRelevant(item, now)) continue;

    const eligibleVotersCount = await countEnrolled(unit._id, "all");
    const proposalId = new ObjectId();
    await c.proposals.insertOne({
      _id: proposalId,
      assessmentId: assessment._id,
      courseUnitId: unit._id,
      academicTermId: termId,
      classScope: "all",
      createdBy: delegateId,
      authorName: "Delegada Teste",
      authorRole: "Delegado(a)",
      assessmentType: item.assessmentType,
      title: item.title,
      justification: item.justification,
      currentDate: item.currentDate,
      currentWeekNumber: getSemesterWeek(toDateIso(item.currentDate)),
      proposedDate: item.proposedDate,
      proposedWeekNumber: getSemesterWeek(toDateIso(item.proposedDate)),
      quorumPercent: 50,
      eligibleVotersCount,
      deadlineAt: item.deadlineAt,
      status: item.status,
      ...(item.decision
        ? {
            teacherDecision: {
              decidedBy: findSeedTeacherId(item.acronym, userIdByEmail) ?? "",
              approved: true,
              ...item.decision,
            },
          }
        : {}),
      createdAt: item.createdAt,
      updatedAt:
        item.decision?.decidedAt ?? (item.status === "open" ? item.createdAt : item.deadlineAt),
    });
    // a delegada e o Pedro votam a favor, seguidos dos alunos gerados
    const studentIds = await findSeedStudentIds(unit._id, "all", userIdByEmail);
    await seedVotes(proposalId, [delegateId, pedroId, ...studentIds], eligibleVotersCount, item);
    insertedTotal += 1;
  }

  console.log(`[seed] ${insertedTotal} propostas de exemplo criadas.`);
}
