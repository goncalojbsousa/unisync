import { ObjectId } from "mongodb";
import { env } from "../config/env";
import { SEMESTER_END_UTC, SEMESTER_START_UTC } from "../lib/date";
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

const shouldReset = process.argv.includes("--reset");

async function resetDevCollections() {
  if (env.nodeEnv === "production") {
    throw new Error("Não é permitido usar --reset em produção.");
  }

  const c = getCollections();
  await Promise.all([
    c.enrollments.deleteMany({}),
    c.assessments.deleteMany({}),
    c.proposals.deleteMany({}),
    c.proposalVotes.deleteMany({}),
    c.delegateElections.deleteMany({}),
    c.delegateElectionVotes.deleteMany({}),
    c.notifications.deleteMany({}),
    c.chatMessages.deleteMany({}),
  ]);
  console.log("[seed] Coleções de desenvolvimento limpas (--reset).");
}

// Orquestrador do seed: semestre, catálogo, contas, avaliações, propostas, eleições, notificações e conversas
async function seed() {
  const db = await connectMongo();
  await ensureIndexes(db);

  if (shouldReset) {
    await resetDevCollections();
  }

  const c = getCollections(db);
  const now = new Date();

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

  const eiCourse = await c.courses.findOne({ institution: "UNIPVC", code: "EI" });
  if (!eiCourse) return;

  const eiUnits = await c.courseUnits.find({ courseId: eiCourse._id }).toArray();
  const userIdByEmail = await seedTestAccounts(term._id, eiUnits);

  const unitByAcronym = new Map(eiUnits.map((u) => [u.acronym, u]));
  const ids = await seedAssessments(term._id, unitByAcronym, now);
  await seedProposals(term._id, unitByAcronym, ids, userIdByEmail, now);
  await seedElections(eiCourse._id, term._id, userIdByEmail, now);
  await seedNotifications(userIdByEmail, now);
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
