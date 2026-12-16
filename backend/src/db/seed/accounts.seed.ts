import { ObjectId } from "mongodb";
import { auth } from "../../lib/auth";
import { getUserId } from "../../lib/users";
import { getCollections } from "../collections";
import type { CourseUnitDoc } from "../models";
import { getDb } from "../mongo";
import { type SeedTestAccount, TEST_ACCOUNT_PASSWORD, TEST_ACCOUNTS } from "./fixtures.data";

// Inscreve um utilizador de teste nas suas UCs
async function seedTestEnrollments(
  userId: string,
  termId: ObjectId,
  eiUnits: CourseUnitDoc[],
  account: SeedTestAccount
) {
  const c = getCollections();
  const now = new Date();
  const className = account.className ?? "Turma A";
  const retakes = account.retakes ?? [];
  const targetAcronyms = [...account.units, ...retakes];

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
          isRetake: retakes.includes(unit.acronym),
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
  const { courseUnits } = getCollections();
  const unitIds = eiUnits.filter((u) => account.units.includes(u.acronym)).map((u) => u._id);
  // retira as UCs de versões anteriores dos dados de exemplo
  await courseUnits.updateMany(
    { _id: { $nin: unitIds }, teacherIds: userId },
    { $pull: { teacherIds: userId } }
  );
  await courseUnits.updateMany({ _id: { $in: unitIds } }, { $addToSet: { teacherIds: userId } });
}

// Cria as contas de teste e devolve mapa email -> userId
export async function seedTestAccounts(
  termId: ObjectId,
  eiUnits: CourseUnitDoc[]
): Promise<Map<string, string>> {
  const userIdByEmail = new Map<string, string>();
  const users = getDb().collection("user");
  for (const account of TEST_ACCOUNTS) {
    const existing = await users.findOne({ email: account.email });
    if (!existing) {
      await auth.api.createUser({
        body: {
          email: account.email,
          password: TEST_ACCOUNT_PASSWORD,
          name: account.name,
        },
      });
    }

    await users.updateOne(
      { email: account.email },
      {
        $set: {
          role: account.role,
          ...(account.studentNumber ? { studentNumber: account.studentNumber } : {}),
          courseId: "EI",
          curricularYear: account.curricularYear ?? 1,
          onboardingCompleted: true,
        },
      }
    );

    const user = await users.findOne({ email: account.email });
    if (user) {
      const userId = getUserId(user);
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
