import { isInSemester } from "@unisync/shared/semester";
import type { AssessmentSourceKind, AssessmentType, NewAssessment } from "$lib/dashboard/data";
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
  { ok: true; assessment: NewAssessment } | { ok: false; error: string };

export function validateAndBuildAssessment(input: AssessmentFormInput): AssessmentFormResult {
  if (!input.selectedUnit) {
    return { ok: false, error: "Seleciona uma unidade curricular." };
  }

  if (!input.date) {
    return { ok: false, error: "Indica a data da avaliação." };
  }
  if (!isInSemester(input.date)) {
    return { ok: false, error: "A data tem de estar dentro do semestre e fora da pausa letiva." };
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

  return {
    ok: true,
    assessment: {
      unitId: input.selectedUnit.unitId,
      type: input.type,
      title: `${input.selectedUnit.acronym} · ${input.type}`,
      classScope: input.classScope,
      date: input.date,
      time: input.time.trim() || undefined,
      weight: parsedWeight,
      sourceKind: input.sourceKind,
      sourceValue: finalSource,
    },
  };
}

/** "Segunda · 10:00 · Turma A · 30% · Semana 9", para a pré-visualização dos formulários. */
export function formatAssessmentPreviewMeta(input: {
  weekday: string;
  time: string;
  classScope: string;
  weight: string;
  week: number;
}): string {
  return [
    input.weekday,
    input.time.trim(),
    input.classScope,
    input.weight && `${input.weight}%`,
    `Semana ${input.week}`,
  ]
    .filter(Boolean)
    .join(" · ");
}
