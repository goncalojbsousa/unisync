import { ACTIVE_SEMESTER, SEMESTER_END_UTC, SEMESTER_START_UTC } from "@unisync/shared/semester";
import { ObjectId } from "mongodb";
import { createApp } from "../src/app";
import { env } from "../src/config/env";
import { getCollections } from "../src/db/collections";
import { ensureIndexes } from "../src/db/indexes";
import type { CourseUnitDoc } from "../src/db/models";
import { connectMongo, getDb } from "../src/db/mongo";
import { seedCatalog } from "../src/db/seed/catalog.seed";
import { auth } from "../src/lib/auth";

const PASSWORD = "palavra-passe-de-teste";
const app = createApp();

export const termId = new ObjectId();

export interface TestUser {
  id: string;
  request: (method: string, path: string, body?: unknown) => Promise<TestResponse>;
}

interface TestResponse {
  status: number;
  // biome-ignore lint/suspicious/noExplicitAny: cada rota devolve um formato diferente
  data: any;
  errorCode?: string;
}

/** Limpa a base de dados de testes e cria o semestre e o catálogo. */
export async function resetTestDatabase(): Promise<void> {
  await connectMongo();
  if (!getDb().databaseName.endsWith("_test")) {
    throw new Error("Os testes só podem correr numa base de dados terminada em _test.");
  }
  await getDb().dropDatabase();
  await ensureIndexes();
  const now = new Date();
  await getCollections().academicTerms.insertOne({
    _id: termId,
    academicYear: ACTIVE_SEMESTER.academicYear,
    semester: ACTIVE_SEMESTER.semester,
    startDate: new Date(SEMESTER_START_UTC),
    endDate: new Date(SEMESTER_END_UTC),
    totalWeeks: ACTIVE_SEMESTER.weeks,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });
  await seedCatalog(now);
}

export async function findUnit(courseCode: string, acronym: string): Promise<CourseUnitDoc> {
  const c = getCollections();
  const course = await c.courses.findOne({ code: courseCode });
  const unit = course && (await c.courseUnits.findOne({ courseId: course._id, acronym }));
  if (!unit) throw new Error(`UC ${courseCode}-${acronym} não encontrada.`);
  return unit;
}

/** Cria uma conta, inicia sessão e devolve um cliente que faz pedidos em nome dela. */
export async function createTestUser(name: string, role = "student"): Promise<TestUser> {
  const email = `${name}@ipvc.pt`;
  await auth.api.createUser({ body: { email, password: PASSWORD, name } });
  await getDb().collection("user").updateOne({ email }, { $set: { role } });

  const login = await send("POST", "/api/auth/sign-in/email", { email, password: PASSWORD });
  const cookie = login.headers
    .getSetCookie()
    .map((item) => item.split(";")[0])
    .join("; ");
  const { user } = (await login.json()) as { user: { id: string } };

  return {
    id: user.id,
    async request(method, path, body) {
      const response = await send(method, `/api/v1${path}`, body, cookie);
      const json = await response.json();
      return { status: response.status, data: json.data, errorCode: json.error?.code };
    },
  };
}

function send(method: string, path: string, body?: unknown, cookie = ""): Promise<Response> {
  return Promise.resolve(
    app.handle(
      new Request(`${env.betterAuthUrl}${path}`, {
        method,
        headers: { "Content-Type": "application/json", Origin: env.webOrigin, Cookie: cookie },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      })
    )
  );
}

export function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 3_600_000).toISOString();
}
