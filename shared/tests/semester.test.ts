import { describe, expect, test } from "bun:test";
import { COURSE_CATALOG } from "../src/catalog";
import {
  getSemesterWeek,
  getSemesterWeekStartDate,
  isInSemester,
  SEMESTER_MAX_DATE,
  SEMESTER_MIN_DATE,
  SEMESTER_WEEKS,
} from "../src/semester";

describe("semestre", () => {
  test("começa numa segunda e acaba num domingo", () => {
    expect(new Date(SEMESTER_MIN_DATE).getUTCDay()).toBe(1);
    expect(new Date(SEMESTER_MAX_DATE).getUTCDay()).toBe(0);
  });

  test("só aceita datas entre o primeiro e o último dia", () => {
    expect(isInSemester(SEMESTER_MIN_DATE)).toBe(true);
    expect(isInSemester(SEMESTER_MAX_DATE)).toBe(true);
    expect(isInSemester("2024-02-29")).toBe(false);
  });

  test("a pausa de Natal não conta como semana", () => {
    expect(getSemesterWeek("2026-12-18")).toBe(14);
    expect(isInSemester("2026-12-20")).toBe(true);
    expect(isInSemester("2026-12-21")).toBe(false);
    expect(isInSemester("2027-01-03")).toBe(false);
    expect(getSemesterWeek("2026-12-26")).toBe(15);
    expect(getSemesterWeekStartDate(15)).toBe("2027-01-04");
    expect(getSemesterWeek("2027-01-04")).toBe(15);
  });

  test("a última semana é a dos exames de época normal", () => {
    expect(getSemesterWeekStartDate(SEMESTER_WEEKS)).toBe("2027-01-18");
    expect(SEMESTER_MAX_DATE).toBe("2027-01-24");
  });

  test("calcula a semana e limita as datas de fora", () => {
    expect(getSemesterWeek(SEMESTER_MIN_DATE)).toBe(1);
    expect(getSemesterWeek(SEMESTER_MAX_DATE)).toBe(SEMESTER_WEEKS);
    expect(getSemesterWeek("1999-01-01")).toBe(1);
    expect(getSemesterWeek("2999-01-01")).toBe(SEMESTER_WEEKS);
  });
});

test("o catálogo não repete cursos nem siglas dentro de um curso", () => {
  const codes = COURSE_CATALOG.map((course) => course.code);
  expect(new Set(codes).size).toBe(codes.length);
  for (const course of COURSE_CATALOG) {
    const acronyms = course.units.map(([acronym]) => acronym);
    expect(new Set(acronyms).size).toBe(acronyms.length);
  }
});
