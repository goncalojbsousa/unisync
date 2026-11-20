import {
  type AssessmentSourceKind,
  type AssessmentType,
  type DashboardAssessment,
  formatAssessmentDateParts,
  getSemesterWeekFromDate,
} from "$lib/dashboard/data";
import type { SelectedUnit } from "$lib/onboarding/catalog";

export interface AssessmentFormInput {
  selectedUnit: SelectedUnit | null;
  classScope: string;
  type: AssessmentType;
  date: string;
  time: string;
  weight: string;
  sourceKind: AssessmentSourceKind;
  sourceValue: string;
  photoFileName: string;
}

export type AssessmentFormResult =
  { ok: true; assessment: DashboardAssessment } | { ok: false; error: string };

export function validateAndBuildAssessment(input: AssessmentFormInput): AssessmentFormResult {
  if (!input.selectedUnit) {
    return { ok: false, error: "Seleciona uma unidade curricular." };
  }

  if (!input.date) {
    return { ok: false, error: "Indica a data da avaliação." };
  }

  const parsedWeight = Number(input.weight);
  if (!Number.isFinite(parsedWeight) || parsedWeight <= 0 || parsedWeight > 100) {
    return { ok: false, error: "Indica um peso válido entre 1% e 100%." };
  }

  const finalSource = input.sourceKind === "photo" ? input.photoFileName : input.sourceValue.trim();
  if (!finalSource) {
    if (input.sourceKind === "moodle") {
      return {
        ok: false,
        error: "Indica o link do Moodle ou escolhe outra fonte de informação.",
      };
    }
    if (input.sourceKind === "photo") {
      return {
        ok: false,
        error: "Seleciona uma foto do slide (JPG ou PNG) ou escolhe outra fonte.",
      };
    }
    return { ok: false, error: "Indica em que aula foi anunciada a avaliação." };
  }

  const { day, month, weekday } = formatAssessmentDateParts(input.date);
  const week = getSemesterWeekFromDate(input.date);
  const metaParts = [
    weekday,
    input.time.trim() || null,
    input.classScope,
    `${parsedWeight}%`,
    input.selectedUnit.isRetake ? "Em atraso" : `Semana ${week}`,
  ].filter(Boolean);

  return {
    ok: true,
    assessment: {
      id: `${input.selectedUnit.unitId}-${Date.now()}`,
      date: input.date,
      time: input.time.trim() || undefined,
      day,
      month,
      unitId: input.selectedUnit.unitId,
      unitAcronym: input.selectedUnit.acronym,
      unitName: input.selectedUnit.name,
      title: `${input.selectedUnit.acronym} · ${input.type}`,
      type: input.type,
      classScope: input.classScope,
      weight: parsedWeight,
      sourceKind: input.sourceKind,
      sourceValue: finalSource,
      meta: metaParts.join(" · "),
      week,
      status: "pending",
      statusLabel: "Por confirmar",
    },
  };
}
