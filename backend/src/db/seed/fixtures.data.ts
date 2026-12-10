import type { AssessmentDoc } from "../models";

// Dados de exemplo para o seed: avaliações, contas de teste e candidaturas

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
  reportReason?: string;
  source: AssessmentDoc["source"];
}

// Avaliações de exemplo de Engenharia Informática (1.º semestre 2025/26)
export const SAMPLE_ASSESSMENTS: readonly SeedAssessmentFixture[] = [
  {
    acronym: "PI",
    type: "mini_teste",
    title: "PI · Mini-teste 1",
    date: "2025-10-02T11:00:00.000Z",
    hasTime: true,
    weekNumber: 3,
    weight: 15,
    classScope: "all",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Plano da UC no Moodle" },
  },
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
    acronym: "IT",
    type: "apresentacao",
    title: "IT · Apresentação oral",
    date: "2025-10-29T15:00:00.000Z",
    hasTime: true,
    weekNumber: 7,
    weight: 20,
    classScope: "Turma A",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Calendário de apresentações" },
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
    acronym: "PI",
    type: "teste_pratico",
    title: "PI · Teste prático",
    date: "2025-11-19T14:30:00.000Z",
    hasTime: true,
    weekNumber: 10,
    weight: 30,
    classScope: "Turma A",
    status: "contested",
    confirmationsCount: 1,
    reportReason: "O docente mencionou que a hora pode passar para as 16:00 no laboratório L2.",
    source: { type: "said_in_class", note: "Anotado no final da aula prática" },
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
    acronym: "RC",
    type: "teste_pratico",
    title: "RC · Teste prático de redes",
    date: "2025-12-10T15:00:00.000Z",
    hasTime: true,
    weekNumber: 13,
    weight: 25,
    classScope: "Turma A",
    status: "pending",
    confirmationsCount: 0,
    source: { type: "said_in_class", note: "Referido no guião da ficha prática 6" },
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
  {
    acronym: "AM",
    type: "exame",
    title: "AM · Exame de época normal",
    date: "2025-12-22T09:30:00.000Z",
    hasTime: true,
    weekNumber: 15,
    weight: 50,
    classScope: "all",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Calendário de exames ESTG" },
  },
];

export interface SeedTestAccount {
  name: string;
  email: string;
  role: "student" | "delegate" | "teacher" | "admin";
  studentNumber?: string;
  className?: string;
  /** UCs em que está inscrito ou, no caso dos docentes, que leciona */
  units?: readonly string[];
}

export const TEST_ACCOUNT_PASSWORD = "unisync123";

export const TEST_STUDENT_UNITS = ["ALGA", "AED", "AM", "ASC", "MD", "PI", "IT", "RC"] as const;

export const TEST_ACCOUNTS: readonly SeedTestAccount[] = [
  // Contas principais de acesso rápido (documentadas no README)
  {
    name: "Aluno Teste",
    email: "aluno@ipvc.pt",
    role: "student",
    studentNumber: "202300001",
    className: "Turma A",
    units: ["ALGA", "AED", "AM", "ASC", "MD", "PI"],
  },
  {
    name: "Delegada Teste",
    email: "delegado@ipvc.pt",
    role: "delegate",
    studentNumber: "202300002",
    className: "Turma A",
    units: ["ALGA", "AED", "AM", "ASC", "MD", "PI", "IT"],
  },
  { name: "Docente Teste", email: "docente@ipvc.pt", role: "teacher", units: ["AED", "PI"] },
  {
    name: "Admin Teste",
    email: "admin@ipvc.pt",
    role: "admin",
    className: "Turma A",
    units: TEST_STUDENT_UNITS,
  },

  // Colegas adicionais da turma (populam /turma, sliders e /admin/utilizadores)
  {
    name: "Pedro Costa",
    email: "pedro.costa@ipvc.pt",
    role: "student",
    studentNumber: "20230112",
    className: "Turma A",
    units: ["ALGA", "AED", "AM", "ASC", "MD", "PI"],
  },
  {
    name: "Joana Ribeiro",
    email: "joana.ribeiro@ipvc.pt",
    role: "student",
    studentNumber: "20230206",
    className: "Turma A",
    units: ["ALGA", "AED", "AM", "ASC", "MD", "IT"],
  },
  {
    name: "Inês Martins",
    email: "ines.martins@ipvc.pt",
    role: "student",
    studentNumber: "20230245",
    className: "Turma A",
    units: ["ALGA", "AED", "AM", "ASC", "MD", "RC"],
  },
  {
    name: "Tiago Ferreira",
    email: "tiago.ferreira@ipvc.pt",
    role: "student",
    studentNumber: "20230318",
    className: "Turma A",
    units: ["ALGA", "AED", "AM", "ASC", "MD"],
  },
  {
    name: "Diogo Almeida",
    email: "diogo.almeida@ipvc.pt",
    role: "student",
    studentNumber: "20230409",
    className: "Turma B",
    units: ["ALGA", "AED", "AM", "ASC", "MD"],
  },
  {
    name: "Sofia Mendes",
    email: "sofia.mendes@ipvc.pt",
    role: "student",
    studentNumber: "20230477",
    className: "Turma B",
    units: ["ALGA", "AED", "AM", "PI", "IT"],
  },
  {
    name: "Rui Nogueira",
    email: "rui.nogueira@ipvc.pt",
    role: "student",
    studentNumber: "20230512",
    className: "Turma A",
    units: ["ALGA", "AED", "AM", "ASC", "MD"],
  },
  {
    name: "Prof. Ana Carvalho",
    email: "ana.carvalho@ipvc.pt",
    role: "teacher",
    units: ["AM", "MD"],
  },
];

export interface SeedChatMessage {
  email: string;
  content: string;
  /** Há quantos minutos foi enviada */
  minutesAgo: number;
}

export interface SeedChatRoom {
  /** Sigla da UC, no caso da sala de uma UC */
  unit?: string;
  /** Emails dos dois participantes, no caso de uma conversa individual */
  participants?: readonly [string, string];
  messages: readonly SeedChatMessage[];
}

// Conversas de exemplo, com as mensagens da mais antiga para a mais recente
// Sem unit nem participants é a sala da Turma A do 1.º ano
export const SAMPLE_CHAT_ROOMS: readonly SeedChatRoom[] = [
  {
    messages: [
      {
        email: "delegado@ipvc.pt",
        content: "Bom dia! Abri a votação para mover o teste de MD. Votem até ao fim do prazo.",
        minutesAgo: 1530,
      },
      {
        email: "pedro.costa@ipvc.pt",
        content: "Já votei a favor. A semana 9 está impossível com quatro avaliações.",
        minutesAgo: 1512,
      },
      {
        email: "joana.ribeiro@ipvc.pt",
        content: "Alguém quer juntar um grupo de estudo para AM na quinta à tarde?",
        minutesAgo: 95,
      },
      { email: "aluno@ipvc.pt", content: "Eu alinho. Na biblioteca às 15h?", minutesAgo: 88 },
    ],
  },
  {
    unit: "AED",
    messages: [
      {
        email: "ines.martins@ipvc.pt",
        content: "No projeto, a árvore tem de ser balanceada ou basta uma árvore binária simples?",
        minutesAgo: 240,
      },
      {
        email: "docente@ipvc.pt",
        content: "Basta uma árvore binária de pesquisa. O balanceamento é valorizado como extra.",
        minutesAgo: 215,
      },
      { email: "ines.martins@ipvc.pt", content: "Perfeito, obrigada!", minutesAgo: 212 },
    ],
  },
  {
    unit: "MD",
    messages: [
      {
        email: "ana.carvalho@ipvc.pt",
        content: "Os exercícios de relações de equivalência já estão disponíveis no Moodle.",
        minutesAgo: 2880,
      },
      {
        email: "delegado@ipvc.pt",
        content: "Obrigada, professora. A turma está a votar uma nova data para o teste.",
        minutesAgo: 2845,
      },
    ],
  },
  {
    participants: ["aluno@ipvc.pt", "joana.ribeiro@ipvc.pt"],
    messages: [
      {
        email: "joana.ribeiro@ipvc.pt",
        content: "Olá! Consegues levar os teus apontamentos de AM na quinta?",
        minutesAgo: 80,
      },
      { email: "aluno@ipvc.pt", content: "Claro, levo o caderno todo.", minutesAgo: 74 },
      { email: "joana.ribeiro@ipvc.pt", content: "Boa, obrigada!", minutesAgo: 73 },
    ],
  },
];
