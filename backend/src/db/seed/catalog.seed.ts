import { ObjectId } from "mongodb";
import { DEFAULT_CLASSES } from "../../lib/academic";
import { getCollections } from "../collections";
import { IPVC_COURSES } from "./catalog.data";

// Cria os cursos e as UCs do IPVC (upsert idempotente)
export async function seedCatalog(now: Date): Promise<void> {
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
