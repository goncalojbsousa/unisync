import { ObjectId } from "mongodb";
import { env } from "../../config/env";
import { auth } from "../../lib/auth";
import { getCollections } from "../collections";
import type { CourseUnitDoc } from "../models";
import { getDb } from "../mongo";
import {
  type SeedTestAccount,
  TEST_ACCOUNT_PASSWORD,
  TEST_ACCOUNTS,
  TEST_STUDENT_UNITS,
} from "./fixtures.data";

// Inscreve um utilizador de teste nas UCs configuradas (ou padrão da Turma A)
async function seedTestEnrollments(
  userId: string,
  termId: ObjectId,
  eiUnits: CourseUnitDoc[],
  account: SeedTestAccount
) {
  const c = getCollections();
  const now = new Date();
  const targetAcronyms = account.units ?? TEST_STUDENT_UNITS;
  const className = account.className ?? "Turma A";

  for (const unit of eiUnits.filter((u) => targetAcronyms.includes(u.acronym))) {
    await c.enrollments.updateOne(
      { userId, courseUnitId: unit._id, academicTermId: termId },
      {
        $setOnInsert: {
          _id: new ObjectId(),
          userId,
          courseUnitId: unit._id,
          academicTermId: termId,
          className,
          isRetake: false,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );
  }
}

// Associa um docente de teste às UCs que leciona
async function seedTaughtUnits(userId: string, eiUnits: CourseUnitDoc[], account: SeedTestAccount) {
  const unitIds = eiUnits.filter((u) => account.units?.includes(u.acronym)).map((u) => u._id);
  await getCollections().courseUnits.updateMany(
    { _id: { $in: unitIds } },
    { $addToSet: { teacherIds: userId } }
  );
}

// Cria as contas de teste (ignorado em produção) e devolve mapa email -> userId
export async function seedTestAccounts(
  termId: ObjectId,
  eiUnits: CourseUnitDoc[]
): Promise<Map<string, string>> {
  const userIdByEmail = new Map<string, string>();
  if (env.nodeEnv === "production") {
    console.log("[seed] Produção: contas de teste ignoradas.");
    return userIdByEmail;
  }

  const users = getDb().collection("user");
  for (const account of TEST_ACCOUNTS) {
    const existing = await users.findOne({ email: account.email });
    if (!existing) {
      await auth.api.createUser({
        body: {
          email: account.email,
          password: TEST_ACCOUNT_PASSWORD,
          name: account.name,
          data: {
            studentNumber: account.studentNumber,
            courseId: "EI",
            curricularYear: 1,
            onboardingCompleted: true,
          },
        },
      });
    }

    await users.updateOne(
      { email: account.email },
      { $set: { role: account.role, onboardingCompleted: true } }
    );

    const user = await users.findOne({ email: account.email });
    if (user) {
      const userId = typeof user.id === "string" && user.id ? user.id : user._id.toHexString();
      userIdByEmail.set(account.email, userId);

      if (account.role === "teacher") {
        await seedTaughtUnits(userId, eiUnits, account);
      } else {
        await seedTestEnrollments(userId, termId, eiUnits, account);
      }
    }
  }

  console.log(
    `[seed] ${TEST_ACCOUNTS.length} contas de teste prontas (palavra-passe: ${TEST_ACCOUNT_PASSWORD}).`
  );
  return userIdByEmail;
}
