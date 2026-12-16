import { COURSE_CATALOG, DEFAULT_CLASSES, SCHOOL_NAME } from "@unisync/shared/catalog";
import { ObjectId } from "mongodb";
import { getCollections } from "../collections";

// Cria os cursos e as UCs do IPVC (upsert idempotente)
export async function seedCatalog(now: Date): Promise<void> {
  const c = getCollections();
  let totalUnits = 0;

  for (const course of COURSE_CATALOG) {
    const courseResult = await c.courses.findOneAndUpdate(
      { institution: "UNIPVC", code: course.code },
      {
        $setOnInsert: {
          _id: new ObjectId(),
          name: course.name,
          code: course.code,
          school: SCHOOL_NAME,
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
          // corrige também as UCs criadas por versões anteriores do catálogo
          $set: { name, curricularYear, semester, updatedAt: now },
          $setOnInsert: {
            _id: new ObjectId(),
            courseId: courseResult._id,
            acronym,
            classes: [...DEFAULT_CLASSES],
            teacherIds: [],
            createdAt: now,
          },
        },
        { upsert: true }
      );
      totalUnits += 1;
    }
  }

  console.log(
    `[seed] Catálogo oficial IPVC pronto (${COURSE_CATALOG.length} cursos, ${totalUnits} UCs).`
  );
}
