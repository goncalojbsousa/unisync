import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { SEMESTER_WEEKS } from "@unisync/shared/semester";
import { ObjectId } from "mongodb";
import { getCollections } from "../src/db/collections";
import { disconnectMongo, getDb } from "../src/db/mongo";
import { notifyClosingElections } from "../src/modules/elections/elections.lifecycle";
import {
  closeExpiredProposals,
  notifyClosingProposals,
} from "../src/modules/proposals/proposals.lifecycle";
import {
  createTestUser,
  findUnit,
  hoursFromNow,
  resetTestDatabase,
  type TestUser,
} from "./helpers";

// Testes de ponta a ponta das regras da API (precisam do MongoDB: bun run db:up)

let student: TestUser;
let delegate: TestUser;
let outsider: TestUser;
let teacher: TestUser;

const enrollment = (courseCode: string, acronym: string, className = "Turma A") => ({
  courseCode,
  acronym,
  className,
  isRetake: false,
});

const assessmentInput = {
  unitId: "ei-aed",
  type: "Teste escrito",
  classScope: "Todas as turmas",
  date: "2026-11-13",
  time: "10:00",
  weight: 30,
  sourceKind: "class",
  sourceValue: "Aula de teste",
};

async function openProposal(deadlineAt = hoursFromNow(72)) {
  const assessment = await delegate.request("POST", "/assessments", assessmentInput);
  const proposal = await delegate.request("POST", "/proposals", {
    assessmentId: assessment.data.id,
    justification: "Semana com muitas avaliações.",
    proposedDate: "2026-11-20",
    deadlineAt,
  });
  expect(proposal.status).toBe(201);
  return { assessmentId: assessment.data.id as string, proposalId: proposal.data.id as string };
}

const countNotifications = (type: "proposal_closing" | "election_closing", id: string) =>
  getCollections().notifications.countDocuments({ type, "relatedEntity.id": id });

beforeAll(async () => {
  await resetTestDatabase();
  student = await createTestUser("aluno");
  delegate = await createTestUser("delegado", "delegate");
  outsider = await createTestUser("externo");
  teacher = await createTestUser("docente", "teacher");
  for (const user of [student, delegate]) {
    await user.request("PUT", "/me/enrollments", { units: [enrollment("EI", "AED")] });
  }
  const other = await outsider.request("PUT", "/me/enrollments", {
    units: [enrollment("GES", "CI")],
  });
  expect(other.data).toHaveLength(1);
});

afterAll(async () => {
  await getDb().dropDatabase();
  await disconnectMongo();
});

describe("inscrições", () => {
  test("substitui a lista sem perder as que se mantêm", async () => {
    const user = await createTestUser("inscricoes");
    const units = [enrollment("EI", "AED"), enrollment("EI", "AM")];
    await user.request("PUT", "/me/enrollments", { units });
    const aed = await findUnit("EI", "AED");
    const filter = { userId: user.id, courseUnitId: aed._id };
    const before = await getCollections().enrollments.findOne(filter);

    const changed = await user.request("PUT", "/me/enrollments", {
      units: [enrollment("EI", "AED", "Turma B"), enrollment("EI", "MD")],
    });

    expect(changed.data.map((item: { acronym: string }) => item.acronym).sort()).toEqual([
      "AED",
      "MD",
    ]);
    const after = await getCollections().enrollments.findOne(filter);
    expect(after?._id).toEqual(before?._id as ObjectId);
    expect(after?.className).toBe("Turma B");
  });

  test("uma UC inválida não altera nada, e a lista pode ficar vazia", async () => {
    const user = await createTestUser("vazio");
    await user.request("PUT", "/me/enrollments", { units: [enrollment("EI", "AED")] });
    const invalid = await user.request("PUT", "/me/enrollments", {
      units: [enrollment("EI", "NAOEXISTE")],
    });
    expect(invalid.status).toBe(400);
    expect((await user.request("GET", "/me/enrollments")).data).toHaveLength(1);

    const empty = await user.request("PUT", "/me/enrollments", { units: [] });
    expect(empty.data).toEqual([]);
  });
});

describe("avaliações", () => {
  test("recusa datas fora do semestre ao criar e ao editar", async () => {
    const outside = { ...assessmentInput, date: "2024-02-29" };
    const created = await student.request("POST", "/assessments", outside);
    expect(created.errorCode).toBe("DATE_OUTSIDE_SEMESTER");

    const valid = await student.request("POST", "/assessments", assessmentInput);
    expect(valid.status).toBe(201);
    const path = `/assessments/${valid.data.id}`;
    const edited = await teacher.request("PATCH", path, { date: "2027-03-01" });
    expect(edited.errorCode).toBe("DATE_OUTSIDE_SEMESTER");
  });

  test("a carga da turma é só para docentes e conta os inscritos", async () => {
    const { data } = await student.request("POST", "/assessments", assessmentInput);
    const path = `/assessments/${data.id}/class-load`;
    expect((await student.request("GET", path)).status).toBe(403);

    const load = await teacher.request("GET", path);
    const enrolled = await getCollections().enrollments.countDocuments({
      courseUnitId: (await findUnit("EI", "AED"))._id,
    });
    expect(load.data).toHaveLength(SEMESTER_WEEKS);
    expect(load.data[0].totalStudents).toBe(enrolled);
  });
});

describe("propostas", () => {
  test("recusa uma nova data na pausa de Natal", async () => {
    const assessment = await delegate.request("POST", "/assessments", assessmentInput);
    const proposal = await delegate.request("POST", "/proposals", {
      assessmentId: assessment.data.id,
      justification: "Teste",
      proposedDate: "2026-12-24",
      deadlineAt: hoursFromNow(48),
    });
    expect(proposal.errorCode).toBe("DATE_OUTSIDE_SEMESTER");
  });

  test("o docente só decide depois de a turma aprovar, e uma única vez", async () => {
    const { assessmentId, proposalId } = await openProposal();
    const decide = () =>
      teacher.request("POST", `/proposals/${proposalId}/decision`, { approved: true });

    expect((await decide()).errorCode).toBe("VOTING_OPEN");

    await student.request("PUT", `/proposals/${proposalId}/vote`, { choice: "for" });
    await getCollections().proposals.updateOne(
      { _id: new ObjectId(proposalId) },
      { $set: { deadlineAt: new Date(Date.now() - 1000), eligibleVotersCount: 2 } }
    );
    await closeExpiredProposals();

    const decided = await decide();
    expect(decided.data.status).toBe("confirmed_by_teacher");
    expect((await decide()).errorCode).toBe("ALREADY_DECIDED");

    const assessments = await teacher.request("GET", "/assessments");
    const moved = assessments.data.find((item: { id: string }) => item.id === assessmentId);
    expect(moved).toMatchObject({ date: "2026-11-20", week: 10, status: "official" });
  });

  test("avisa uma única vez quando falta menos de um dia", async () => {
    const { proposalId } = await openProposal();
    await notifyClosingProposals();
    expect(await countNotifications("proposal_closing", proposalId)).toBe(0);

    await getCollections().proposals.updateOne(
      { _id: new ObjectId(proposalId) },
      { $set: { deadlineAt: new Date(hoursFromNow(20)) } }
    );
    await notifyClosingProposals();
    const sent = await countNotifications("proposal_closing", proposalId);
    expect(sent).toBeGreaterThan(0);
    await notifyClosingProposals();
    expect(await countNotifications("proposal_closing", proposalId)).toBe(sent);
  });

  test("uma votação curta não repete o aviso de abertura", async () => {
    const { proposalId } = await openProposal(hoursFromNow(5));
    await notifyClosingProposals();
    expect(await countNotifications("proposal_closing", proposalId)).toBe(0);
  });
});

describe("eleições", () => {
  test("só participam os alunos do curso e ano", async () => {
    const created = await teacher.request("POST", "/elections", {
      courseCode: "EI",
      curricularYear: 1,
      deadlineAt: hoursFromNow(72),
      candidates: [],
    });
    expect(created.status).toBe(201);
    expect(created.data.canParticipate).toBe(false);
    const path = `/elections/${created.data.id}`;

    expect((await outsider.request("POST", `${path}/candidates`, { pitch: "Eu" })).status).toBe(
      403
    );
    const nominated = await student.request("POST", `${path}/candidates`, { pitch: "Eu" });
    expect(nominated.status).toBe(200);
    expect(nominated.data.canParticipate).toBe(true);

    const vote = { candidateUserId: student.id };
    expect((await outsider.request("PUT", `${path}/vote`, vote)).status).toBe(403);
    expect((await delegate.request("PUT", `${path}/vote`, vote)).data.totalVotes).toBe(1);

    await getCollections().delegateElections.updateOne(
      { _id: new ObjectId(created.data.id as string) },
      { $set: { deadlineAt: new Date(hoursFromNow(20)) } }
    );
    await notifyClosingElections();
    await notifyClosingElections();
    const { eligibleVotersCount } = created.data;
    expect(await countNotifications("election_closing", created.data.id)).toBe(eligibleVotersCount);
  });

  test("não abre com candidatos de outro curso", async () => {
    const created = await teacher.request("POST", "/elections", {
      courseCode: "EI",
      curricularYear: 2,
      deadlineAt: hoursFromNow(72),
      candidates: [{ userId: outsider.id, name: "Externo", studentNumber: "", pitch: "" }],
    });
    expect(created.errorCode).toBe("INVALID_CANDIDATE");
  });
});
