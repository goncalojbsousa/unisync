import { COURSE_CATALOG, DEFAULT_CLASSES } from "@unisync/shared/catalog";
import { ACTIVE_SEMESTER } from "@unisync/shared/semester";
import { ObjectId } from "mongodb";
import { auth } from "../../lib/auth";
import { getCollections } from "../collections";
import type { CourseUnitDoc } from "../models";
import { getDb } from "../mongo";
import { TEST_ACCOUNT_PASSWORD } from "./fixtures.data";
import { FIRST_NAMES, LAST_NAMES, STUDENTS_PER_CLASS } from "./students.data";

const CURRICULAR_YEARS = [1, 2, 3] as const;

interface SeedStudent {
  name: string;
  email: string;
  studentNumber: string;
  courseCode: string;
  curricularYear: number;
  className: string;
}

// Nome do aluno n.º index: a cada volta aos nomes próprios avança um apelido, para não repetir
function buildStudentName(index: number): string {
  const round = Math.floor(index / FIRST_NAMES.length);
  const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
  const lastName = LAST_NAMES[(index + round) % LAST_NAMES.length];
  return `${firstName} ${lastName}`;
}

// Gera sempre os mesmos alunos: STUDENTS_PER_CLASS por cada curso, ano e turma
function buildStudents(): SeedStudent[] {
  const students: SeedStudent[] = [];
  // ano civil em que começou o ano letivo ("2026/27" -> 2026)
  const startYear = Number(ACTIVE_SEMESTER.academicYear.slice(0, 4));

  for (const course of COURSE_CATALOG) {
    for (const curricularYear of CURRICULAR_YEARS) {
      for (const className of DEFAULT_CLASSES) {
        const classLetter = className.slice(-1).toLowerCase();
        for (let position = 1; position <= STUDENTS_PER_CLASS; position++) {
          const index = students.length;
          const entryYear = startYear + 1 - curricularYear;
          students.push({
            name: buildStudentName(index),
            // por exemplo aluno.ei1a01@ipvc.pt (EI, 1.º ano, Turma A)
            email: `aluno.${course.code.toLowerCase()}${curricularYear}${classLetter}${String(position).padStart(2, "0")}@ipvc.pt`,
            studentNumber: `${entryYear}${String(index + 1).padStart(5, "0")}`,
            courseCode: course.code,
            curricularYear,
            className,
          });
        }
      }
    }
  }

  return students;
}

// Cria as contas em falta diretamente nas coleções do Better Auth
// A palavra-passe é igual para todos, por isso o hash (lento) só é calculado uma vez
async function createMissingAccounts(students: SeedStudent[], createdAt: Date): Promise<void> {
  const users = getDb().collection("user");
  const emails = students.map((student) => student.email);
  const existingEmails = new Set(await users.distinct("email", { email: { $in: emails } }));
  const missing = students.filter((student) => !existingEmails.has(student.email));
  if (missing.length === 0) return;

  const { password } = await auth.$context;
  const passwordHash = await password.hash(TEST_ACCOUNT_PASSWORD);
  const newUsers = missing.map((student) => ({
    _id: new ObjectId(),
    name: student.name,
    email: student.email,
    emailVerified: false,
    image: null,
    role: "student",
    banned: false,
    studentNumber: student.studentNumber,
    courseId: student.courseCode,
    curricularYear: student.curricularYear,
    isWorkingStudent: false,
    onboardingCompleted: true,
    createdAt,
    updatedAt: createdAt,
  }));

  await users.insertMany(newUsers);
  await getDb()
    .collection("account")
    .insertMany(
      newUsers.map((user) => ({
        accountId: user._id.toHexString(),
        providerId: "credential",
        userId: user._id,
        password: passwordHash,
        createdAt,
        updatedAt: createdAt,
      }))
    );
}

// O número começa pelo ano de entrada, por isso muda quando o seed passa para outro ano letivo
async function updateStudentNumbers(students: SeedStudent[]): Promise<void> {
  await getDb()
    .collection("user")
    .bulkWrite(
      students.map(({ email, studentNumber }) => ({
        updateOne: { filter: { email }, update: { $set: { studentNumber } } },
      })),
      { ordered: false }
    );
}

// Agrupa as UCs obrigatórias do semestre por curso e ano (as opcionais ficam sem inscrições de exemplo)
async function loadMandatoryUnits(): Promise<Map<string, CourseUnitDoc[]>> {
  const c = getCollections();
  const courses = await c.courses.find({ institution: "UNIPVC" }).toArray();
  const codeById = new Map(courses.map((course) => [course._id.toHexString(), course.code]));
  const units = await c.courseUnits
    .find({ semester: ACTIVE_SEMESTER.semester, name: { $not: /\(opcional\)$/ } })
    .toArray();

  return Map.groupBy(
    units,
    (unit) => `${codeById.get(unit.courseId.toHexString())}-${unit.curricularYear}`
  );
}

// Inscreve cada aluno nas UCs obrigatórias do seu ano, sempre na mesma turma
async function enrollStudents(students: SeedStudent[], termId: ObjectId, now: Date): Promise<void> {
  const users = await getDb()
    .collection("user")
    .find(
      { email: { $in: students.map((student) => student.email) } },
      { projection: { email: 1 } }
    )
    .toArray();
  const userIdByEmail = new Map(users.map((user) => [user.email, user._id.toString()]));
  const unitsByCourseYear = await loadMandatoryUnits();

  const operations = students.flatMap((student) => {
    const userId = userIdByEmail.get(student.email);
    if (!userId) return [];
    const units = unitsByCourseYear.get(`${student.courseCode}-${student.curricularYear}`) ?? [];
    return units.map((unit) => ({
      updateOne: {
        filter: { userId, courseUnitId: unit._id, academicTermId: termId },
        update: {
          $setOnInsert: {
            _id: new ObjectId(),
            className: student.className,
            isRetake: false,
            createdAt: now,
            updatedAt: now,
          },
        },
        upsert: true,
      },
    }));
  });

  await getCollections().enrollments.bulkWrite(operations, { ordered: false });
}

// Preenche todas as turmas de todos os cursos com alunos de exemplo
export async function seedStudents(termId: ObjectId, termStart: Date, now: Date): Promise<void> {
  const students = buildStudents();
  // com a data de início do semestre ficam depois das contas principais na lista do admin
  await createMissingAccounts(students, termStart);
  await updateStudentNumbers(students);
  await enrollStudents(students, termId, now);

  console.log(
    `[seed] ${students.length} alunos de exemplo prontos (${STUDENTS_PER_CLASS} por turma).`
  );
}
