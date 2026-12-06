import { ObjectId } from "mongodb";
import { getCollections } from "../collections";
import type { AssessmentDoc, CourseUnitDoc } from "../models";
import { SAMPLE_ASSESSMENTS } from "./fixtures.data";

export interface SeedAssessmentIds {
  mdAssessmentId: ObjectId;
  aedAssessmentId: ObjectId;
  ascAssessmentId: ObjectId;
}

// Cria as avaliações de exemplo (se o semestre ainda não tiver nenhuma)
export async function seedAssessments(
  termId: ObjectId,
  unitByAcronym: Map<string, CourseUnitDoc>,
  now: Date
): Promise<SeedAssessmentIds> {
  const c = getCollections();
  const existingCount = await c.assessments.countDocuments({ academicTermId: termId });

  if (existingCount > 0) {
    const mdUnit = unitByAcronym.get("MD");
    const aedUnit = unitByAcronym.get("AED");
    const ascUnit = unitByAcronym.get("ASC");
    const [existingMd, existingAed, existingAsc] = await Promise.all([
      mdUnit ? c.assessments.findOne({ academicTermId: termId, courseUnitId: mdUnit._id }) : null,
      aedUnit ? c.assessments.findOne({ academicTermId: termId, courseUnitId: aedUnit._id }) : null,
      ascUnit ? c.assessments.findOne({ academicTermId: termId, courseUnitId: ascUnit._id }) : null,
    ]);
    return {
      mdAssessmentId: existingMd?._id ?? new ObjectId(),
      aedAssessmentId: existingAed?._id ?? new ObjectId(),
      ascAssessmentId: existingAsc?._id ?? new ObjectId(),
    };
  }

  let mdAssessmentId = new ObjectId();
  let aedAssessmentId = new ObjectId();
  let ascAssessmentId = new ObjectId();
  const docsToInsert: AssessmentDoc[] = [];

  for (const item of SAMPLE_ASSESSMENTS) {
    const unit = unitByAcronym.get(item.acronym);
    if (!unit) continue;

    const id = new ObjectId();
    if (item.acronym === "MD" && item.weekNumber === 9) mdAssessmentId = id;
    if (item.acronym === "AED" && item.weekNumber === 6) aedAssessmentId = id;
    if (item.acronym === "ASC" && item.weekNumber === 9) ascAssessmentId = id;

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
      confirmations: Array.from({ length: item.confirmationsCount }, (_, idx) => ({
        userId: `seed-student-${idx + 1}`,
        confirmedAt: now,
      })),
      reports: item.reportReason
        ? [{ userId: "seed-student-1", reason: item.reportReason, createdAt: now }]
        : [],
      createdAt: now,
      updatedAt: now,
    });
  }

  if (docsToInsert.length > 0) {
    await c.assessments.insertMany(docsToInsert);
    console.log(`[seed] ${docsToInsert.length} avaliações predefinidas criadas.`);
  }

  return { mdAssessmentId, aedAssessmentId, ascAssessmentId };
}
