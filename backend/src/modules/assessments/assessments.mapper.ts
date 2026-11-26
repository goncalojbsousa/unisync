import type {
  AssessmentDoc,
  AssessmentSourceType,
  AssessmentStatus,
  AssessmentType,
  CourseUnitDoc,
} from "../../db/models";
import { formatClassScope } from "../../lib/academic";
import { MONTHS_PT, toDateIso, toTimeString, WEEKDAYS_PT } from "../../lib/date";

// o mapper converte entre o formato da base de dados e o formato que o frontend usa

// tipos de avaliacao com o texto que o frontend mostra
export type FrontendAssessmentType =
  | "Teste escrito"
  | "Teste prático"
  | "Mini-teste"
  | "Entrega de projeto"
  | "Apresentação"
  | "Exame";

// origem da data no frontend: link do moodle, foto do slide ou dito na aula
export type FrontendSourceKind = "moodle" | "photo" | "class";

// avaliacao como a api a devolve ao frontend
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
  /** linha de resumo, por exemplo segunda, 10:00, turma a, 30%, semana 9 */
  meta: string;
  week: number;
  status: AssessmentStatus;
  statusLabel: string;
}

// dados que o frontend envia para registar uma avaliacao
export interface CreateAssessmentInput {
  /** uc no formato curso-sigla, por exemplo ei-sir */
  unitId: string;
  type: FrontendAssessmentType;
  title?: string;
  classScope: string;
  date: string;
  time?: string;
  weight: number;
  sourceKind: FrontendSourceKind;
  sourceValue: string;
}

// tabelas de conversao entre os textos do frontend e os valores da base de dados
const TYPE_LABEL_TO_DB: Record<FrontendAssessmentType, AssessmentType> = {
  "Teste escrito": "teste_escrito",
  "Teste prático": "teste_pratico",
  "Mini-teste": "mini_teste",
  "Entrega de projeto": "entrega_projeto",
  Apresentação: "apresentacao",
  Exame: "exame",
};

// tipos sem texto proprio no frontend aparecem como entrega de projeto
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

export function mapAssessmentTypeToDb(type: FrontendAssessmentType): AssessmentType {
  return TYPE_LABEL_TO_DB[type];
}

export function mapAssessmentTypeToLabel(type: AssessmentType): FrontendAssessmentType {
  return DB_TO_TYPE_LABEL[type];
}

export function mapSourceKindToDb(sourceKind: FrontendSourceKind): AssessmentSourceType {
  return SOURCE_KIND_TO_DB[sourceKind];
}

// texto do estado, por exemplo confirmada, 3 colegas
function buildStatusLabel(doc: AssessmentDoc): string {
  if (doc.status === "official") return "Oficial";
  if (doc.status === "contested") return "Contestada";
  if (doc.status === "confirmed") {
    const count = Math.max(1, doc.confirmations.length);
    return `Confirmada · ${count} ${count === 1 ? "colega" : "colegas"}`;
  }
  return "Por confirmar";
}

// converte o documento da base de dados no formato do frontend
// a uc e opcional, se faltar usa uc como sigla
export function toAssessmentDto(doc: AssessmentDoc, unit?: CourseUnitDoc): AssessmentDto {
  const dateIso = toDateIso(doc.date);
  const day = String(doc.date.getUTCDate()).padStart(2, "0");
  const month = MONTHS_PT[doc.date.getUTCMonth()];
  const weekday = WEEKDAYS_PT[doc.date.getUTCDay()];
  // so mostra hora se a avaliacao tiver hora marcada
  const time = doc.hasTime ? toTimeString(doc.date) : undefined;
  const unitAcronym = unit?.acronym ?? "UC";
  const unitName = unit?.name ?? unitAcronym;
  const typeLabel = mapAssessmentTypeToLabel(doc.type);
  const classScopeLabel = formatClassScope(doc.classScope);
  const sourceKind = DB_TO_SOURCE_KIND[doc.source.type];
  // o valor da fonte pode estar no url, na nota ou no label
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
