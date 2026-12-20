import { describe, expect, test } from "bun:test";
import { COURSE_CATALOG } from "@unisync/shared/catalog";
import { ACTIVE_SEMESTER, getSemesterWeek, isInSemester } from "@unisync/shared/semester";
import {
  buildSampleProposals,
  FIRST_YEAR_UNITS,
  SAMPLE_ASSESSMENTS,
} from "../src/db/seed/fixtures.data";

const inClass = (classScope: string) =>
  SAMPLE_ASSESSMENTS.filter((item) => ["all", classScope].includes(item.classScope));

describe("dados de exemplo", () => {
  test("as avaliações são de UCs do semestre ativo e em dias úteis do semestre", () => {
    const units = COURSE_CATALOG.find((course) => course.code === "EI")?.units ?? [];
    for (const item of SAMPLE_ASSESSMENTS) {
      const unit = units.find(([acronym]) => acronym === item.acronym);
      expect(unit?.[3]).toBe(ACTIVE_SEMESTER.semester);
      expect(isInSemester(item.date.slice(0, 10))).toBe(true);
      expect([0, 6]).not.toContain(new Date(item.date).getUTCDay());
    }
  });

  test("os pesos de cada UC somam 100% em todas as turmas", () => {
    for (const classScope of ["Turma A", "Turma B", "Turma C"]) {
      const byUnit = Map.groupBy(inClass(classScope), (item) => item.acronym);
      for (const items of byUnit.values()) {
        expect(items.reduce((sum, item) => sum + item.weight, 0)).toBe(100);
      }
    }
  });

  test("só a semana 15 fica sobrecarregada", () => {
    const firstYear = inClass("Turma A").filter((item) =>
      FIRST_YEAR_UNITS.some((acronym) => acronym === item.acronym)
    );
    const byWeek = Map.groupBy(firstYear, (item) => getSemesterWeek(item.date.slice(0, 10)));
    const overloaded = [...byWeek].filter(([, items]) => items.length >= 4);
    expect(overloaded.map(([week]) => week)).toEqual([15]);
  });

  test("as propostas partem da data da avaliação que querem mudar", () => {
    for (const proposal of buildSampleProposals(new Date())) {
      const assessment = SAMPLE_ASSESSMENTS.find((item) => item.title === proposal.assessmentTitle);
      // depois de confirmada, a avaliação já está na nova data
      const expected = proposal.decision ? proposal.proposedDate : proposal.currentDate;
      expect(assessment?.date).toBe(expected.toISOString());
    }
  });
});
