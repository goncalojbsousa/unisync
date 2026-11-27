import { ObjectId } from "mongodb";
import { env } from "../config/env";
import { DEFAULT_CLASSES } from "../lib/academic";
import { auth } from "../lib/auth";
import { SEMESTER_END_UTC, SEMESTER_START_UTC } from "../lib/date";
import { getCollections } from "./collections";
import { ensureIndexes } from "./indexes";
import type { AssessmentDoc, CourseUnitDoc, ProposalDoc, ProposalVoteChoice } from "./models";
import { connectMongo, disconnectMongo, getDb } from "./mongo";
import { IPVC_COURSES } from "./seed/catalog.data";
import {
  SAMPLE_ASSESSMENTS,
  TEST_ACCOUNT_PASSWORD,
  TEST_ACCOUNTS,
  TEST_STUDENT_UNITS,
} from "./seed/fixtures.data";

// script que enche a base de dados com dados de exemplo (bun run db:seed)
// pode correr varias vezes: o que ja existe nao e duplicado

// cria votos falsos numa proposta, com ids de utilizador inventados
async function seedVotes(
  proposalId: ObjectId,
  counts: { for: number; against: number; abstain: number },
  voterPrefix: string,
  now: Date
) {
  const c = getCollections();
  // lista com um elemento por voto, por exemplo 3 a favor = for, for, for
  const choices: ProposalVoteChoice[] = [
    ...Array<ProposalVoteChoice>(counts.for).fill("for"),
    ...Array<ProposalVoteChoice>(counts.against).fill("against"),
    ...Array<ProposalVoteChoice>(counts.abstain).fill("abstain"),
  ];
  await c.proposalVotes.insertMany(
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

// cria os cursos e as ucs do ipvc
// usa upsert com setOnInsert: cria se nao existir e nao mexe se ja existir
async function seedCatalog(now: Date): Promise<void> {
  const c = getCollections();
  let totalUnits = 0;

  for (const course of IPVC_COURSES) {
    const courseResult = await c.courses.findOneAndUpdate(
      { institution: "UNIPVC", code: course.code },
      {
        $setOnInsert: {
          _id: new ObjectId(),
          name: course.name,
          code: course.code,
          school: course.school,
          institution: "UNIPVC",
          yearsCount: 3,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true, returnDocument: "after" }
    );

    if (!courseResult) {
      throw new Error(`Falha ao criar/obter o curso ${course.code}.`);
    }

    for (const [acronym, name, curricularYear, semester] of course.units) {
      await c.courseUnits.updateOne(
        { courseId: courseResult._id, acronym },
        {
          $setOnInsert: {
            _id: new ObjectId(),
            courseId: courseResult._id,
            name,
            acronym,
            curricularYear,
            semester,
            classes: [...DEFAULT_CLASSES],
            teacherIds: [],
            createdAt: now,
            updatedAt: now,
          },
        },
        { upsert: true }
      );
      totalUnits += 1;
    }
  }

  console.log(
    `[seed] Catálogo oficial IPVC pronto (${IPVC_COURSES.length} cursos, ${totalUnits} UCs).`
  );
}

// cria as avaliacoes de exemplo, so se o semestre ainda nao tiver nenhuma
// devolve os ids das avaliacoes de md e aed, que as propostas de exemplo usam
async function seedAssessments(
  termId: ObjectId,
  unitByAcronym: Map<string, CourseUnitDoc>,
  now: Date
): Promise<{ mdAssessmentId: ObjectId; aedAssessmentId: ObjectId }> {
  const c = getCollections();
  const existingCount = await c.assessments.countDocuments({ academicTermId: termId });

  // ja ha avaliacoes: so procura os ids de md e aed para as propostas
  if (existingCount > 0) {
    const mdUnit = unitByAcronym.get("MD");
    const aedUnit = unitByAcronym.get("AED");
    const [existingMd, existingAed] = await Promise.all([
      mdUnit ? c.assessments.findOne({ academicTermId: termId, courseUnitId: mdUnit._id }) : null,
      aedUnit ? c.assessments.findOne({ academicTermId: termId, courseUnitId: aedUnit._id }) : null,
    ]);
    return {
      mdAssessmentId: existingMd?._id ?? new ObjectId(),
      aedAssessmentId: existingAed?._id ?? new ObjectId(),
    };
  }

  let mdAssessmentId = new ObjectId();
  let aedAssessmentId = new ObjectId();
  const docsToInsert: AssessmentDoc[] = [];

  for (const item of SAMPLE_ASSESSMENTS) {
    const unit = unitByAcronym.get(item.acronym);
    if (!unit) continue;

    // guarda os ids das avaliacoes que vao ter propostas
    const id = new ObjectId();
    if (item.acronym === "MD" && item.weekNumber === 9) mdAssessmentId = id;
    if (item.acronym === "AED" && item.weekNumber === 6) aedAssessmentId = id;

    docsToInsert.push({
      _id: id,
      courseUnitId: unit._id,
      academicTermId: termId,
      classScope: item.classScope,
      type: item.type,
      title: item.title,
      date: new Date(item.date),
      hasTime: item.hasTime,
      weekNumber: item.weekNumber,
      weight: item.weight,
      source: item.source,
      status: item.status,
      createdBy: "seed-delegate",
      // confirmacoes falsas para a avaliacao parecer confirmada por colegas
      confirmations: Array.from({ length: item.confirmationsCount }, (_, idx) => ({
        userId: `seed-student-${idx + 1}`,
        confirmedAt: now,
      })),
      reports: [],
      createdAt: now,
      updatedAt: now,
    });
  }

  if (docsToInsert.length > 0) {
    await c.assessments.insertMany(docsToInsert);
    console.log(`[seed] ${docsToInsert.length} avaliações predefinidas criadas.`);
  }

  return { mdAssessmentId, aedAssessmentId };
}

// cria duas propostas de exemplo, so se o semestre ainda nao tiver nenhuma
// uma aberta (md) e uma ja confirmada pelo docente (aed)
async function seedProposals(
  termId: ObjectId,
  unitByAcronym: Map<string, CourseUnitDoc>,
  ids: { mdAssessmentId: ObjectId; aedAssessmentId: ObjectId },
  now: Date
): Promise<void> {
  const c = getCollections();
  const existingCount = await c.proposals.countDocuments({ academicTermId: termId });
  if (existingCount > 0) return;

  const mdUnit = unitByAcronym.get("MD");
  const aedUnit = unitByAcronym.get("AED");

  if (mdUnit) {
    const openProposalId = new ObjectId();
    const openProposal: ProposalDoc = {
      _id: openProposalId,
      assessmentId: ids.mdAssessmentId,
      courseUnitId: mdUnit._id,
      academicTermId: termId,
      classScope: "all",
      createdBy: "seed-delegate",
      authorName: "Marta Sousa",
      authorRole: "Delegada",
      assessmentType: "Teste escrito",
      title: "Mover o teste de MD da semana 9 para a 10",
      justification:
        "Temos quatro avaliações na semana 9 (AM, AED, ASC e MD). A semana 10 está livre e dá-nos margem para preparar melhor o teste.",
      currentDate: new Date("2025-11-14T11:00:00.000Z"),
      currentWeekNumber: 9,
      proposedDate: new Date("2025-11-21T11:00:00.000Z"),
      proposedWeekNumber: 10,
      quorumPercent: 50,
      eligibleVotersCount: 42,
      // prazo daqui a 2 dias para continuar aberta
      deadlineAt: new Date(Date.now() + 2 * 86_400_000),
      status: "open",
      createdAt: now,
      updatedAt: now,
    };
    await c.proposals.insertOne(openProposal);
    await seedVotes(openProposalId, { for: 16, against: 4, abstain: 2 }, "seed-voter", now);
  }

  if (aedUnit) {
    const closedProposalId = new ObjectId();
    const closedProposal: ProposalDoc = {
      _id: closedProposalId,
      assessmentId: ids.aedAssessmentId,
      courseUnitId: aedUnit._id,
      academicTermId: termId,
      classScope: "all",
      createdBy: "seed-delegate",
      authorName: "Marta Sousa",
      authorRole: "Delegada",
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
      createdAt: new Date(now.getTime() - 86_400_000),
      updatedAt: new Date(now.getTime() - 86_400_000),
    };
    await c.proposals.insertOne(closedProposal);
    await seedVotes(
      closedProposalId,
      { for: 28, against: 3, abstain: 2 },
      "seed-closed-voter",
      now
    );
  }

  console.log("[seed] Propostas e votos predefinidos criados.");
}

// inscreve um utilizador de teste nas ucs de exemplo, na turma a
async function seedTestEnrollments(userId: string, termId: ObjectId, eiUnits: CourseUnitDoc[]) {
  const c = getCollections();
  const now = new Date();
  for (const unit of eiUnits.filter((u) => TEST_STUDENT_UNITS.includes(u.acronym))) {
    await c.enrollments.updateOne(
      { userId, courseUnitId: unit._id, academicTermId: termId },
      {
        $setOnInsert: {
          _id: new ObjectId(),
          userId,
          courseUnitId: unit._id,
          academicTermId: termId,
          className: "Turma A",
          isRetake: false,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );
  }
}

// cria uma conta de teste para cada papel (aluno, delegado, docente, admin)
// nunca corre em producao
async function seedTestAccounts(termId: ObjectId, eiUnits: CourseUnitDoc[]) {
  if (env.nodeEnv === "production") {
    console.log("[seed] Produção: contas de teste ignoradas.");
    return;
  }

  const users = getDb().collection("user");
  for (const account of TEST_ACCOUNTS) {
    const existing = await users.findOne({ email: account.email });
    if (!existing) {
      // a conta e criada pelo better auth para a palavra passe ficar encriptada
      await auth.api.createUser({
        body: {
          email: account.email,
          password: TEST_ACCOUNT_PASSWORD,
          name: account.name,
          data: {
            studentNumber: account.studentNumber,
            courseId: "EI",
            curricularYear: 1,
          },
        },
      });
    }

    // define o papel depois de criar, porque o createUser so aceita admin ou user
    await users.updateOne({ email: account.email }, { $set: { role: account.role } });

    // alunos e delegados ficam inscritos nas ucs que tem avaliacoes de exemplo
    if (account.role === "student" || account.role === "delegate") {
      const user = await users.findOne({ email: account.email });
      if (user) await seedTestEnrollments(user._id.toHexString(), termId, eiUnits);
    }
  }

  console.log(
    `[seed] Contas de teste prontas: ${TEST_ACCOUNTS.map((a) => a.email).join(", ")} (palavra-passe: ${TEST_ACCOUNT_PASSWORD}).`
  );
}

// ordem do seed: semestre, catalogo, contas de teste, avaliacoes e propostas
async function seed() {
  const db = await connectMongo();
  await ensureIndexes(db);
  const c = getCollections(db);
  const now = new Date();

  // semestre letivo de exemplo (1 semestre de 2025/26)
  const term = await c.academicTerms.findOneAndUpdate(
    { academicYear: "2025/26", semester: 1 },
    {
      $setOnInsert: {
        _id: new ObjectId(),
        academicYear: "2025/26",
        semester: 1,
        startDate: new Date(SEMESTER_START_UTC),
        endDate: new Date(SEMESTER_END_UTC),
        totalWeeks: 15,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  if (!term) {
    throw new Error("Falha ao criar/obter o semestre letivo.");
  }

  await seedCatalog(now);

  // os dados de exemplo sao todos de engenharia informatica
  const eiCourse = await c.courses.findOne({ institution: "UNIPVC", code: "EI" });
  if (!eiCourse) return;

  const eiUnits = await c.courseUnits.find({ courseId: eiCourse._id }).toArray();
  await seedTestAccounts(term._id, eiUnits);
  const unitByAcronym = new Map(eiUnits.map((u) => [u.acronym, u]));

  const ids = await seedAssessments(term._id, unitByAcronym, now);
  await seedProposals(term._id, unitByAcronym, ids, now);
}

// fecha sempre a ligacao ao mongo no fim, mesmo com erro
seed()
  .catch((error) => {
    console.error("[seed] Erro ao executar seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectMongo();
  });
