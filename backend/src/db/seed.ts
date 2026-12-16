import { ACTIVE_SEMESTER, SEMESTER_END_UTC, SEMESTER_START_UTC } from "@unisync/shared/semester";
import { ObjectId } from "mongodb";
import { env } from "../config/env";
import { getCollections } from "./collections";
import { ensureIndexes } from "./indexes";
import { connectMongo, disconnectMongo } from "./mongo";
import { seedTestAccounts } from "./seed/accounts.seed";
import { seedAssessments } from "./seed/assessments.seed";
import { seedCatalog } from "./seed/catalog.seed";
import { seedChat } from "./seed/chat.seed";
import { seedElections } from "./seed/elections.seed";
import { seedNotifications } from "./seed/notifications.seed";
import { seedProposals } from "./seed/proposals.seed";
import { seedStudents } from "./seed/students.seed";

const shouldReset = process.argv.includes("--reset");

async function resetDevCollections() {
  if (env.nodeEnv === "production") {
    throw new Error("Não é permitido usar --reset em produção.");
  }

  const c = getCollections();
  await Promise.all([
    c.courseUnits.deleteMany({}),
    c.enrollments.deleteMany({}),
    c.assessments.deleteMany({}),
    c.proposals.deleteMany({}),
    c.proposalVotes.deleteMany({}),
    c.delegateElections.deleteMany({}),
    c.delegateElectionVotes.deleteMany({}),
    c.notifications.deleteMany({}),
    c.chatMessages.deleteMany({}),
    c.chatReads.deleteMany({}),
  ]);
  console.log("[seed] Coleções de desenvolvimento limpas (--reset).");
}

// Orquestrador do seed: semestre, catálogo, alunos, contas, avaliações, propostas, eleições, notificações e conversas
async function seed() {
  const db = await connectMongo();
  await ensureIndexes(db);

  if (shouldReset) {
    await resetDevCollections();
  }

  const c = getCollections(db);
  const now = new Date();
  const { academicYear, semester, weeks } = ACTIVE_SEMESTER;

  // só pode haver um semestre ativo de cada vez
  await c.academicTerms.updateMany(
    { isActive: true, $nor: [{ academicYear, semester }] },
    { $set: { isActive: false, updatedAt: now } }
  );

  const term = await c.academicTerms.findOneAndUpdate(
    { academicYear, semester },
    {
      $set: {
        isActive: true,
        startDate: new Date(SEMESTER_START_UTC),
        endDate: new Date(SEMESTER_END_UTC),
        totalWeeks: weeks,
        updatedAt: now,
      },
      $setOnInsert: {
        _id: new ObjectId(),
        academicYear,
        semester,
        createdAt: now,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  if (!term) {
    throw new Error("Falha ao criar/obter o semestre letivo.");
  }

  await seedCatalog(now);

  await seedStudents(term._id, term.startDate, now);

  const eiCourse = await c.courses.findOne({ institution: "UNIPVC", code: "EI" });
  if (!eiCourse) return;

  const eiUnits = await c.courseUnits.find({ courseId: eiCourse._id }).toArray();
  const userIdByEmail = await seedTestAccounts(term._id, eiUnits);

  const unitByAcronym = new Map(eiUnits.map((u) => [u.acronym, u]));
  await seedAssessments(term._id, unitByAcronym, userIdByEmail, now);
  await seedProposals(term._id, unitByAcronym, userIdByEmail, now);
  await seedElections(eiCourse._id, term._id, userIdByEmail);
  await seedNotifications(term._id, userIdByEmail, now);
  await seedChat(term._id, unitByAcronym, userIdByEmail, now);
}

seed()
  .catch((error) => {
    console.error("[seed] Erro ao executar seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectMongo();
  });
