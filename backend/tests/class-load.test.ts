import { expect, test } from "bun:test";
import { SEMESTER_WEEKS } from "@unisync/shared/semester";
import { ObjectId } from "mongodb";
import { buildWeekLoads } from "../src/modules/assessments/assessments.load";

test("conta a carga real de cada aluno, por turma e semana", () => {
  const unitA = new ObjectId();
  const unitB = new ObjectId();
  const enrollments = [
    { userId: "ana", courseUnitId: unitA, className: "Turma A" },
    { userId: "ana", courseUnitId: unitB, className: "Turma A" },
    { userId: "rui", courseUnitId: unitA, className: "Turma B" },
  ];
  // semana 3: três avaliações para todos em A e uma só para a Turma A em B
  const assessments = [
    ...Array.from({ length: 3 }, () => ({
      courseUnitId: unitA,
      classScope: "all",
      weekNumber: 3,
    })),
    { courseUnitId: unitB, classScope: "Turma A", weekNumber: 3 },
    { courseUnitId: unitB, classScope: "Turma B", weekNumber: 3 },
  ];

  const loads = buildWeekLoads(["ana", "rui"], enrollments, assessments);

  expect(loads).toHaveLength(SEMESTER_WEEKS);
  // a Ana tem 4 e o Rui tem 3: com mais uma avaliação ficam os dois sobrecarregados
  expect(loads[2]).toEqual({
    week: 3,
    totalStudents: 2,
    calmCount: 0,
    moderateCount: 1,
    overloadedCount: 1,
    afterOverloadedCount: 2,
  });
  expect(loads[0]).toMatchObject({ calmCount: 2, overloadedCount: 0, afterOverloadedCount: 0 });
});
