import type { AssessmentDoc, ProposalDoc } from "../models";

// Dados de exemplo para o seed: avaliações, propostas, contas de teste e conversas

export interface SeedAssessmentFixture {
  acronym: string;
  type: AssessmentDoc["type"];
  title: string;
  date: string;
  weight: number;
  classScope: string;
  status: AssessmentDoc["status"];
  confirmationsCount: number;
  reportReason?: string;
  source: AssessmentDoc["source"];
}

// Avaliações de Engenharia Informática no 1.º semestre de 2026/27 (os pesos de cada UC somam 100%)
// A semana 15, a primeira depois do Natal, tem quatro avaliações do 1.º ano
export const SAMPLE_ASSESSMENTS: readonly SeedAssessmentFixture[] = [
  {
    acronym: "ALGA",
    type: "mini_teste",
    title: "ALGA · Mini-teste",
    date: "2026-10-07T10:00:00.000Z",
    weight: 15,
    classScope: "all",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Plano da UC no Moodle" },
  },
  {
    acronym: "ASC",
    type: "teste_escrito",
    title: "ASC · 1.º teste escrito",
    date: "2026-10-21T09:30:00.000Z",
    weight: 35,
    classScope: "all",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Mapa oficial de avaliações" },
  },
  {
    acronym: "AED",
    type: "entrega_projeto",
    title: "AED · Entrega de projeto",
    date: "2026-10-29T23:59:00.000Z",
    weight: 25,
    classScope: "all",
    status: "official",
    confirmationsCount: 6,
    source: {
      type: "moodle_link",
      url: "https://elearning.ipvc.pt/mod/assign/view.php?id=1042",
      label: "https://elearning.ipvc.pt/mod/assign/view.php?id=1042",
    },
  },
  {
    acronym: "MD",
    type: "mini_teste",
    title: "MD · Mini-teste",
    date: "2026-11-04T11:00:00.000Z",
    weight: 20,
    classScope: "all",
    status: "confirmed",
    confirmationsCount: 5,
    source: { type: "said_in_class", note: "Dito na aula teórica" },
  },
  {
    acronym: "AM",
    type: "teste_escrito",
    title: "AM · 1.º teste escrito",
    date: "2026-11-09T10:00:00.000Z",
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
    date: "2026-11-17T14:00:00.000Z",
    weight: 30,
    classScope: "Turma B",
    status: "confirmed",
    confirmationsCount: 3,
    source: { type: "said_in_class", note: "Aula prática de terça-feira" },
  },
  {
    acronym: "AED",
    type: "teste_pratico",
    title: "AED · Teste prático",
    date: "2026-11-18T14:00:00.000Z",
    weight: 30,
    classScope: "Turma A",
    status: "confirmed",
    confirmationsCount: 4,
    source: { type: "said_in_class", note: "Aula prática de quarta-feira" },
  },
  {
    acronym: "AED",
    type: "teste_pratico",
    title: "AED · Teste prático",
    date: "2026-11-19T14:00:00.000Z",
    weight: 30,
    classScope: "Turma C",
    status: "confirmed",
    confirmationsCount: 3,
    source: { type: "said_in_class", note: "Aula prática de quinta-feira" },
  },
  {
    acronym: "ALGA",
    type: "teste_escrito",
    title: "ALGA · 1.º teste escrito",
    date: "2026-11-25T10:00:00.000Z",
    weight: 40,
    classScope: "all",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Plano da UC no Moodle" },
  },
  {
    acronym: "MD",
    type: "teste_escrito",
    title: "MD · 1.º teste escrito",
    date: "2026-11-27T11:00:00.000Z",
    weight: 30,
    classScope: "all",
    status: "confirmed",
    confirmationsCount: 7,
    source: { type: "said_in_class", note: "Data dada pela docente na aula" },
  },
  {
    acronym: "BD",
    type: "entrega_projeto",
    title: "BD · Entrega do modelo de dados",
    date: "2026-12-04T23:59:00.000Z",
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
    type: "apresentacao",
    title: "ASC · Apresentação oral",
    date: "2026-12-16T15:00:00.000Z",
    weight: 20,
    classScope: "all",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Calendário de apresentações" },
  },
  {
    acronym: "AM",
    type: "teste_escrito",
    title: "AM · 2.º teste escrito",
    date: "2027-01-05T10:00:00.000Z",
    weight: 30,
    classScope: "all",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Calendário oficial de AM" },
  },
  {
    acronym: "AED",
    type: "teste_escrito",
    title: "AED · Teste escrito",
    date: "2027-01-06T14:00:00.000Z",
    weight: 45,
    classScope: "all",
    status: "confirmed",
    confirmationsCount: 4,
    source: { type: "said_in_class", note: "Dito na última aula antes do Natal" },
  },
  {
    acronym: "ASC",
    type: "entrega_projeto",
    title: "ASC · Entrega de projeto",
    date: "2027-01-07T23:59:00.000Z",
    weight: 45,
    classScope: "all",
    status: "pending",
    confirmationsCount: 0,
    source: { type: "said_in_class", note: "Enunciado apresentado na aula teórica" },
  },
  {
    acronym: "MD",
    type: "teste_escrito",
    title: "MD · 2.º teste escrito",
    date: "2027-01-08T11:00:00.000Z",
    weight: 50,
    classScope: "all",
    status: "confirmed",
    confirmationsCount: 3,
    source: { type: "said_in_class", note: "Confirmado pela docente no final da aula" },
  },
  {
    acronym: "ALGA",
    type: "teste_escrito",
    title: "ALGA · 2.º teste escrito",
    date: "2027-01-13T10:00:00.000Z",
    weight: 45,
    classScope: "all",
    status: "contested",
    confirmationsCount: 1,
    reportReason: "O docente disse que a hora pode passar para as 16:00.",
    source: { type: "said_in_class", note: "Anotado no final da aula" },
  },
  {
    acronym: "BD",
    type: "teste_escrito",
    title: "BD · Teste escrito",
    date: "2027-01-14T14:30:00.000Z",
    weight: 70,
    classScope: "all",
    status: "pending",
    confirmationsCount: 0,
    source: { type: "said_in_class", note: "Data provisória indicada na aula" },
  },
  {
    acronym: "AM",
    type: "exame",
    title: "AM · Exame de época normal",
    date: "2027-01-19T09:30:00.000Z",
    weight: 40,
    classScope: "all",
    status: "official",
    confirmationsCount: 0,
    source: { type: "official_teacher", label: "Calendário de exames da ESTG" },
  },
];

export interface SeedProposalFixture {
  acronym: string;
  /** Título da avaliação que a proposta quer mudar */
  assessmentTitle: string;
  assessmentType: string;
  title: string;
  justification: string;
  currentDate: Date;
  proposedDate: Date;
  createdAt: Date;
  deadlineAt: Date;
  status: ProposalDoc["status"];
  /** Percentagem dos inscritos que votou em cada opção */
  votes: { for: number; against: number; abstain: number };
  /** Decisão do docente, nas propostas já concluídas */
  decision?: { note: string; decidedAt: Date };
}

const HOUR_MS = 3_600_000;

// Uma proposta aberta (MD), uma aprovada à espera do docente (ASC) e uma já confirmada (AED)
// As duas primeiras contam a partir de agora, para a votação estar sempre a decorrer
export function buildSampleProposals(now: Date): SeedProposalFixture[] {
  const hoursFromNow = (hours: number) => new Date(now.getTime() + hours * HOUR_MS);
  return [
    {
      acronym: "MD",
      assessmentTitle: "MD · 2.º teste escrito",
      assessmentType: "Teste escrito",
      title: "Mover o teste de MD da semana 15 para a 16",
      justification:
        "Temos quatro avaliações na semana 15 (AM, AED, ASC e MD), logo a seguir às férias. A semana 16 está mais leve e dá margem para preparar melhor o teste.",
      currentDate: new Date("2027-01-08T11:00:00.000Z"),
      proposedDate: new Date("2027-01-15T11:00:00.000Z"),
      createdAt: hoursFromNow(-26),
      deadlineAt: hoursFromNow(48),
      status: "open",
      votes: { for: 30, against: 8, abstain: 4 },
    },
    {
      acronym: "ASC",
      assessmentTitle: "ASC · Entrega de projeto",
      assessmentType: "Entrega de projeto",
      title: "Adiar a entrega de ASC da semana 15 para a 16",
      justification:
        "A entrega coincide na mesma semana com os testes de AM, AED e MD. Mais uma semana permite testar o projeto no laboratório.",
      currentDate: new Date("2027-01-07T23:59:00.000Z"),
      proposedDate: new Date("2027-01-14T23:59:00.000Z"),
      createdAt: hoursFromNow(-96),
      deadlineAt: hoursFromNow(-12),
      status: "approved",
      votes: { for: 58, against: 8, abstain: 4 },
    },
    {
      acronym: "AED",
      assessmentTitle: "AED · Entrega de projeto",
      assessmentType: "Entrega de projeto",
      title: "Adiar a entrega do projeto de AED da semana 6 para a 7",
      justification:
        "Coincidia com o teste de ASC na semana 6. O adiamento permite concluir os testes em laboratório.",
      currentDate: new Date("2026-10-22T23:59:00.000Z"),
      proposedDate: new Date("2026-10-29T23:59:00.000Z"),
      createdAt: new Date("2026-10-12T10:00:00.000Z"),
      deadlineAt: new Date("2026-10-15T17:00:00.000Z"),
      status: "confirmed_by_teacher",
      votes: { for: 62, against: 7, abstain: 5 },
      decision: {
        note: "Nova data confirmada pelo docente para 29 de outubro.",
        decidedAt: new Date("2026-10-16T09:00:00.000Z"),
      },
    },
  ];
}

export interface SeedTestAccount {
  name: string;
  email: string;
  role: "student" | "delegate" | "teacher" | "admin";
  studentNumber?: string;
  className?: string;
  /** Ano curricular (1.º ano se não for indicado) */
  curricularYear?: number;
  /** UCs em que está inscrito ou, no caso dos docentes, que leciona */
  units: readonly string[];
  /** UCs de anos anteriores que está a repetir */
  retakes?: readonly string[];
}

export const TEST_ACCOUNT_PASSWORD = "unisync123";

// UCs do 1.º semestre do 1.º ano de Engenharia Informática
export const FIRST_YEAR_UNITS = ["ALGA", "AED", "AM", "ASC", "MD"] as const;

export const TEST_ACCOUNTS: readonly SeedTestAccount[] = [
  // Contas principais de acesso rápido (documentadas no README)
  {
    name: "Aluno Teste",
    email: "aluno@ipvc.pt",
    role: "student",
    studentNumber: "202690001",
    className: "Turma A",
    units: FIRST_YEAR_UNITS,
  },
  {
    name: "Delegada Teste",
    email: "delegado@ipvc.pt",
    role: "delegate",
    studentNumber: "202690002",
    className: "Turma A",
    units: FIRST_YEAR_UNITS,
  },
  { name: "Docente Teste", email: "docente@ipvc.pt", role: "teacher", units: ["AED", "ASC", "BD"] },
  {
    name: "Admin Teste",
    email: "admin@ipvc.pt",
    role: "admin",
    className: "Turma A",
    units: FIRST_YEAR_UNITS,
  },

  // Colegas adicionais da turma (populam /turma, sliders e /admin/utilizadores)
  {
    name: "Pedro Costa",
    email: "pedro.costa@ipvc.pt",
    role: "student",
    studentNumber: "202690003",
    className: "Turma A",
    units: FIRST_YEAR_UNITS,
  },
  {
    name: "Joana Ribeiro",
    email: "joana.ribeiro@ipvc.pt",
    role: "student",
    studentNumber: "202690004",
    className: "Turma A",
    units: FIRST_YEAR_UNITS,
  },
  {
    name: "Inês Martins",
    email: "ines.martins@ipvc.pt",
    role: "student",
    studentNumber: "202690005",
    className: "Turma A",
    units: FIRST_YEAR_UNITS,
  },
  {
    name: "Tiago Ferreira",
    email: "tiago.ferreira@ipvc.pt",
    role: "student",
    studentNumber: "202690006",
    className: "Turma A",
    units: FIRST_YEAR_UNITS,
  },
  {
    name: "Diogo Almeida",
    email: "diogo.almeida@ipvc.pt",
    role: "student",
    studentNumber: "202690007",
    className: "Turma B",
    units: FIRST_YEAR_UNITS,
  },
  {
    name: "Sofia Mendes",
    email: "sofia.mendes@ipvc.pt",
    role: "student",
    studentNumber: "202590001",
    className: "Turma B",
    curricularYear: 2,
    units: ["BD", "ES1", "IO", "POO", "P1"],
    retakes: ["AM"],
  },
  {
    name: "Rui Nogueira",
    email: "rui.nogueira@ipvc.pt",
    role: "student",
    studentNumber: "202690008",
    className: "Turma A",
    units: FIRST_YEAR_UNITS,
  },
  {
    name: "Prof. Ana Carvalho",
    email: "ana.carvalho@ipvc.pt",
    role: "teacher",
    units: ["ALGA", "AM", "MD"],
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
        content: "Já votei a favor. A semana 15 está impossível com quatro avaliações.",
        minutesAgo: 1512,
      },
      {
        email: "joana.ribeiro@ipvc.pt",
        content: "Alguém quer juntar um grupo de estudo para o teste de AM na próxima semana?",
        minutesAgo: 95,
      },
      {
        email: "aluno@ipvc.pt",
        content: "Eu alinho. Fazemos por videochamada às 15h?",
        minutesAgo: 88,
      },
    ],
  },
  {
    unit: "AED",
    messages: [
      {
        email: "ines.martins@ipvc.pt",
        content:
          "No teste escrito sai balanceamento de árvores ou só árvores binárias de pesquisa?",
        minutesAgo: 240,
      },
      {
        email: "docente@ipvc.pt",
        content: "Só árvores binárias de pesquisa. O balanceamento fica para o semestre que vem.",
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
        content: "Olá! Consegues partilhar os teus apontamentos de AM antes da videochamada?",
        minutesAgo: 80,
      },
      {
        email: "aluno@ipvc.pt",
        content: "Claro, digitalizo o caderno todo e envio.",
        minutesAgo: 74,
      },
      { email: "joana.ribeiro@ipvc.pt", content: "Boa, obrigada!", minutesAgo: 73 },
    ],
  },
];
