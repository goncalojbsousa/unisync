import { ObjectId } from "mongodb";
import { getCollections } from "./collections";
import { ensureIndexes } from "./indexes";
import { connectMongo, disconnectMongo } from "./mongo";

async function seed() {
  const db = await connectMongo();
  await ensureIndexes(db);
  const c = getCollections(db);
  const now = new Date();

  // 1. Semestre letivo ativo (1.º semestre 2025/26 · 15 semanas)
  const termResult = await c.academicTerms.findOneAndUpdate(
    { academicYear: "2025/26", semester: 1 },
    {
      $setOnInsert: {
        _id: new ObjectId(),
        academicYear: "2025/26",
        semester: 1,
        startDate: new Date("2025-09-15T00:00:00.000Z"),
        endDate: new Date("2025-12-28T23:59:59.000Z"),
        totalWeeks: 15,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  if (!termResult) {
    throw new Error("Falha ao criar/obter o semestre letivo.");
  }

  // 2. Curso (Engenharia Informática · ESTG · UNIPVC)
  const courseResult = await c.courses.findOneAndUpdate(
    { institution: "UNIPVC", code: "EI" },
    {
      $setOnInsert: {
        _id: new ObjectId(),
        name: "Engenharia Informática",
        code: "EI",
        school: "Escola Superior de Tecnologia e Gestão",
        institution: "UNIPVC",
        yearsCount: 3,
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  if (!courseResult) {
    throw new Error("Falha ao criar/obter o curso.");
  }

  // 3. Unidades Curriculares base (alinhadas com os mockups)
  const defaultUnits = [
    {
      acronym: "SIR",
      name: "Sistemas de Informação em Rede",
      curricularYear: 3,
      semester: 1 as const,
      classes: ["Turma A", "Turma B", "Turma C"],
    },
    {
      acronym: "RC",
      name: "Redes de Computadores",
      curricularYear: 3,
      semester: 1 as const,
      classes: ["Turma A", "Turma B", "Turma C"],
    },
    {
      acronym: "PEI3",
      name: "Projeto de Engenharia Informática 3",
      curricularYear: 3,
      semester: 1 as const,
      classes: ["Turma A", "Turma B", "Turma C"],
    },
    {
      acronym: "BD",
      name: "Bases de Dados",
      curricularYear: 2,
      semester: 1 as const,
      classes: ["Turma A", "Turma B", "Turma C"],
    },
    {
      acronym: "ABD",
      name: "Administração de Bases de Dados",
      curricularYear: 2,
      semester: 2 as const,
      classes: ["Turma A", "Turma B"],
    },
  ];

  for (const unit of defaultUnits) {
    await c.courseUnits.updateOne(
      { courseId: courseResult._id, acronym: unit.acronym },
      {
        $setOnInsert: {
          _id: new ObjectId(),
          courseId: courseResult._id,
          name: unit.name,
          acronym: unit.acronym,
          curricularYear: unit.curricularYear,
          semester: unit.semester,
          classes: unit.classes,
          teacherIds: [],
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );
  }

  console.log("[seed] Catálogo base (semestre, curso e UCs) e índices prontos.");
}

seed()
  .catch((error) => {
    console.error("[seed] Erro ao executar seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectMongo();
  });
