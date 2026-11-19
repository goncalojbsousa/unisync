import type { AssessmentDoc } from "../models";

export interface SeedAssessmentFixture {
  acronym: string;
  type: AssessmentDoc["type"];
  title: string;
  date: string;
  hasTime: boolean;
  weekNumber: number;
  weight: number;
  classScope: string;
  status: AssessmentDoc["status"];
  confirmationsCount: number;
  source: AssessmentDoc["source"];
}

export const SAMPLE_ASSESSMENTS: readonly SeedAssessmentFixture[] = [
  {
    acronym: "ALGA",
    type: "mini_teste",
    title: "ALGA · Mini-teste",
    date: "2025-10-08T10:00:00.000Z",
    hasTime: true,
    weekNumber: 4,
    weight: 15,
    classScope: "all",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Plano da UC no Moodle" },
  },
  {
    acronym: "AED",
    type: "entrega_projeto",
    title: "AED · Entrega de projeto",
    date: "2025-10-23T23:59:00.000Z",
    hasTime: true,
    weekNumber: 6,
    weight: 25,
    classScope: "all",
    status: "confirmed",
    confirmationsCount: 6,
    source: {
      type: "moodle_link",
      url: "https://elearning.ipvc.pt/mod/assign/view.php?id=1042",
      label: "https://elearning.ipvc.pt/mod/assign/view.php?id=1042",
    },
  },
  {
    acronym: "AM",
    type: "teste_escrito",
    title: "AM · Teste escrito",
    date: "2025-11-10T10:00:00.000Z",
    hasTime: true,
    weekNumber: 9,
    weight: 30,
    classScope: "all",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Calendário oficial de AM" },
  },
  {
    acronym: "AED",
    type: "teste_pratico",
    title: "AED · Teste prático",
    date: "2025-11-12T14:00:00.000Z",
    hasTime: true,
    weekNumber: 9,
    weight: 30,
    classScope: "Turma A",
    status: "confirmed",
    confirmationsCount: 4,
    source: { type: "said_in_class", note: "Aula prática de quarta-feira" },
  },
  {
    acronym: "ASC",
    type: "entrega_projeto",
    title: "ASC · Entrega de projeto",
    date: "2025-11-13T23:59:00.000Z",
    hasTime: true,
    weekNumber: 9,
    weight: 25,
    classScope: "all",
    status: "pending",
    confirmationsCount: 0,
    source: { type: "said_in_class", note: "Enunciado apresentado na aula teórica" },
  },
  {
    acronym: "MD",
    type: "teste_escrito",
    title: "MD · Teste escrito",
    date: "2025-11-14T11:00:00.000Z",
    hasTime: true,
    weekNumber: 9,
    weight: 35,
    classScope: "all",
    status: "confirmed",
    confirmationsCount: 3,
    source: { type: "said_in_class", note: "Confirmado pela docente no final da aula" },
  },
  {
    acronym: "ALGA",
    type: "teste_escrito",
    title: "ALGA · Teste escrito",
    date: "2025-11-26T10:00:00.000Z",
    hasTime: true,
    weekNumber: 11,
    weight: 40,
    classScope: "all",
    status: "pending",
    confirmationsCount: 0,
    source: { type: "said_in_class", note: "Data provisória indicada na aula" },
  },
  {
    acronym: "BD",
    type: "entrega_projeto",
    title: "BD · Entrega de projeto",
    date: "2025-12-04T23:59:00.000Z",
    hasTime: true,
    weekNumber: 12,
    weight: 30,
    classScope: "all",
    status: "confirmed",
    confirmationsCount: 5,
    source: {
      type: "moodle_link",
      url: "https://elearning.ipvc.pt/mod/assign/view.php?id=2089",
      label: "https://elearning.ipvc.pt/mod/assign/view.php?id=2089",
    },
  },
  {
    acronym: "ASC",
    type: "teste_escrito",
    title: "ASC · Teste escrito",
    date: "2025-12-16T09:30:00.000Z",
    hasTime: true,
    weekNumber: 14,
    weight: 35,
    classScope: "all",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Mapa oficial de avaliações" },
  },
];
