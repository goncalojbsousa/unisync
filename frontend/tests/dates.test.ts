import { describe, expect, test } from "bun:test";
import { SEMESTER_WEEKS } from "@unisync/shared/semester";
import { SEMESTER_WEEK_RANGES } from "../src/lib/dashboard/timeline";
import { formatProposalCountdown } from "../src/lib/proposals/data";
import { shiftDateByWeeks } from "../src/lib/teacher/calendar";
import { buildCandidateComparisons, type WeekLoad } from "../src/lib/teacher/load";
import {
  formatShortDateTime,
  getFutureDateIso,
  toDeadlineIso,
  validateVotingDeadline,
} from "../src/lib/utils/dates";

describe("prazos", () => {
  test("a hora escolhida é a hora local, no inverno e no verão", () => {
    for (const day of ["2026-01-15", "2026-07-15"]) {
      const iso = toDeadlineIso(day, "18:00");
      expect(new Date(iso).getHours()).toBe(18);
      expect(formatShortDateTime(iso)).toEndWith("18:00");
    }
  });

  test("valida o prazo mínimo e máximo", () => {
    expect(validateVotingDeadline(getFutureDateIso(3), "18:00", "votação")).toBeNull();
    expect(validateVotingDeadline(getFutureDateIso(-1), "18:00", "votação")).toContain("futuro");
    expect(validateVotingDeadline(getFutureDateIso(20), "18:00", "votação")).toContain("14 dias");
  });

  test("mostra o tempo que falta", () => {
    const now = Date.parse("2025-11-10T10:00:00Z");
    expect(formatProposalCountdown("2025-11-12T11:00:00Z", now)).toBe("Termina em 2d 1h");
    expect(formatProposalCountdown("2025-11-10T09:00:00Z", now)).toBe("Prazo terminado");
  });
});

test("as semanas mostram um ou dois meses", () => {
  expect(SEMESTER_WEEK_RANGES[0].range).toBe("14–20 set.");
  expect(SEMESTER_WEEK_RANGES[2].label).toBe("28 set. – 4 outubro");
});

test("avançar uma semana salta a pausa de Natal", () => {
  expect(shiftDateByWeeks("2026-12-18", 1)).toBe("2027-01-08");
  expect(shiftDateByWeeks("2027-01-08", -1)).toBe("2026-12-18");
});

test("compara a data atual com a candidata usando a carga da API", () => {
  const loads: WeekLoad[] = Array.from({ length: SEMESTER_WEEKS }, (_, index) => ({
    week: index + 1,
    totalStudents: 20,
    calmCount: 20,
    moderateCount: 0,
    overloadedCount: index,
    afterOverloadedCount: index + 1,
  }));
  const items = buildCandidateComparisons(loads, "2026-11-13", "2026-11-20");
  expect(items.map((item) => item.tag)).toEqual(["Data atual", "Candidata", "Alternativa"]);
  expect(items[1]).toMatchObject({ week: 10, beforeOverloaded: 9, afterOverloaded: 10 });
});
