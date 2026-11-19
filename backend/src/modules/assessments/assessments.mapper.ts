import type {
  AssessmentDoc,
  AssessmentSourceType,
  AssessmentStatus,
  AssessmentType,
  CourseUnitDoc,
} from "../../db/models";
import { formatClassScope } from "../../lib/academic";
import { MONTHS_PT, toDateIso, toTimeString, WEEKDAYS_PT } from "../../lib/date";

export type FrontendAssessmentType =
  | "Teste escrito"
  | "Teste prático"
  | "Mini-teste"
  | "Entrega de projeto"
  | "Apresentação"
  | "Exame";

export type FrontendSourceKind = "moodle" | "photo" | "class";

export interface AssessmentDto {
  id: string;
  date: string;
  time?: string;
  day: string;
  month: string;
  unitId: string;
  unitAcronym: string;
  unitName: string;
  title: string;
  type: FrontendAssessmentType;
  classScope: string;
  weight: number;
  sourceKind: FrontendSourceKind;
  sourceValue: string;
  meta: string;
  week: number;
  status: AssessmentStatus;
  statusLabel: string;
}

export interface CreateAssessmentInput {
  unitId?: string;
  unitAcronym: string;
  unitName?: string;
  type: string;
  title?: string;
  classScope: string;
  date: string;
  time?: string;
  weight: number;
  sourceKind: FrontendSourceKind;
  sourceValue: string;
}

const TYPE_LABEL_TO_DB: Record<string, AssessmentType> = {
  "Teste escrito": "teste_escrito",
  "Teste prático": "teste_pratico",
  "Mini-teste": "mini_teste",
  "Entrega de projeto": "entrega_projeto",
  Apresentação: "apresentacao",
  Exame: "exame",
};

const DB_TO_TYPE_LABEL: Record<AssessmentType, FrontendAssessmentType> = {
  teste_escrito: "Teste escrito",
  teste_pratico: "Teste prático",
  mini_teste: "Mini-teste",
  entrega_projeto: "Entrega de projeto",
  trabalho: "Entrega de projeto",
  apresentacao: "Apresentação",
  exame: "Exame",
  outro: "Entrega de projeto",
};

const SOURCE_KIND_TO_DB: Record<FrontendSourceKind, AssessmentSourceType> = {
  moodle: "moodle_link",
  photo: "slide_photo",
  class: "said_in_class",
};

const DB_TO_SOURCE_KIND: Record<AssessmentSourceType, FrontendSourceKind> = {
  moodle_link: "moodle",
  slide_photo: "photo",
  said_in_class: "class",
  official_teacher: "class",
};

export function mapAssessmentTypeToDb(type: string): AssessmentType {
  return TYPE_LABEL_TO_DB[type] ?? "outro";
}

export function mapAssessmentTypeToLabel(type: AssessmentType): FrontendAssessmentType {
  return DB_TO_TYPE_LABEL[type] ?? "Entrega de projeto";
}

export function mapSourceKindToDb(sourceKind: FrontendSourceKind): AssessmentSourceType {
  return SOURCE_KIND_TO_DB[sourceKind] ?? "said_in_class";
}

function buildStatusLabel(doc: AssessmentDoc): string {
  if (doc.status === "official") return "Oficial";
  if (doc.status === "contested") return "Contestada";
  if (doc.status === "confirmed") {
    const count = Math.max(1, doc.confirmations.length);
    return `Confirmada · ${count} ${count === 1 ? "colega" : "colegas"}`;
  }
  return "Por confirmar";
}

export function toAssessmentDto(doc: AssessmentDoc, unit?: CourseUnitDoc): AssessmentDto {
  const dateIso = toDateIso(doc.date);
  const day = String(doc.date.getUTCDate()).padStart(2, "0");
  const month = MONTHS_PT[doc.date.getUTCMonth()] ?? "SET";
  const weekday = WEEKDAYS_PT[doc.date.getUTCDay()] ?? "Segunda";
  const time = doc.hasTime ? toTimeString(doc.date) : undefined;
  const unitAcronym = unit?.acronym ?? "UC";
  const unitName = unit?.name ?? unitAcronym;
  const typeLabel = mapAssessmentTypeToLabel(doc.type);
  const classScopeLabel = formatClassScope(doc.classScope);
  const sourceKind = DB_TO_SOURCE_KIND[doc.source.type] ?? "class";
  const sourceValue = doc.source.url ?? doc.source.note ?? doc.source.label ?? "";

  const metaParts = [
    weekday,
    time ?? null,
    classScopeLabel,
    `${doc.weight}%`,
    `Semana ${doc.weekNumber}`,
  ].filter(Boolean);

  return {
    id: doc._id.toHexString(),
    date: dateIso,
    time,
    day,
    month,
    unitId: doc.courseUnitId.toHexString(),
    unitAcronym,
    unitName,
    title: doc.title,
    type: typeLabel,
    classScope: classScopeLabel,
    weight: doc.weight,
    sourceKind,
    sourceValue,
    meta: metaParts.join(" · "),
    week: doc.weekNumber,
    status: doc.status,
    statusLabel: buildStatusLabel(doc),
  };
}
