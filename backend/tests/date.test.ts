import { describe, expect, test } from "bun:test";
import {
  assertValidVotingDeadline,
  formatUpdatedLabel,
  parseUtcDateTime,
  requireSemesterWeek,
} from "../src/lib/date";
import { hoursFromNow } from "./helpers";

describe("datas", () => {
  test("rejeita dias que não existem e datas fora do semestre", () => {
    expect(() => requireSemesterWeek("2026-11-31")).toThrow("Data inválida");
    expect(() => requireSemesterWeek("2024-02-29")).toThrow("dentro do semestre");
    expect(requireSemesterWeek("2026-11-13")).toBe(9);
  });

  test("rejeita horas inválidas", () => {
    expect(() => parseUtcDateTime("2026-11-13", "25:00")).toThrow("Hora inválida");
  });

  test("o prazo de uma votação tem de ser futuro e até 14 dias", () => {
    expect(() => assertValidVotingDeadline("ontem", "votação")).toThrow("data válida");
    expect(() => assertValidVotingDeadline(hoursFromNow(-1), "votação")).toThrow("no futuro");
    expect(() => assertValidVotingDeadline(hoursFromNow(15 * 24), "votação")).toThrow("14 dias");
    const deadline = hoursFromNow(48);
    expect(assertValidVotingDeadline(deadline, "votação").toISOString()).toBe(deadline);
  });

  test("mostra a hora de Portugal, também no horário de verão", () => {
    expect(formatUpdatedLabel(new Date("2025-07-10T14:30:00Z"))).toBe("10 jul, 15:30");
    expect(formatUpdatedLabel(new Date("2025-01-10T14:30:00Z"))).toBe("10 jan, 14:30");
  });
});
