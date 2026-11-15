import { ObjectId } from "mongodb";
import { getCollections } from "./collections";
import { ensureIndexes } from "./indexes";
import { connectMongo, disconnectMongo } from "./mongo";

type SeedUnit = readonly [
  acronym: string,
  name: string,
  curricularYear: 1 | 2 | 3,
  semester: 1 | 2,
];

interface SeedCourse {
  code: string;
  name: string;
  school: string;
  units: readonly SeedUnit[];
}

const DEFAULT_CLASSES = ["Turma A", "Turma B", "Turma C"];

/** Planos de estudos oficiais da ESTG · IPVC (ipvc.pt/estg/cursos/...). */
const IPVC_COURSES: readonly SeedCourse[] = [
  {
    code: "EI",
    name: "Engenharia Informática",
    school: "Escola Superior de Tecnologia e Gestão",
    units: [
      ["ALGA", "Álgebra Linear e Geometria Analítica", 1, 1],
      ["AED", "Algoritmos e Estruturas de Dados", 1, 1],
      ["AM", "Análise Matemática", 1, 1],
      ["ASC", "Arquiteturas e Sistemas de Computadores", 1, 1],
      ["MD", "Matemática Discreta", 1, 1],
      ["EST", "Estatística", 1, 2],
      ["PGE", "Princípios de Gestão Empresarial", 1, 2],
      ["IT", "Inglês Técnico", 1, 2],
      ["PI", "Programação Imperativa", 1, 2],
      ["RC", "Redes de Computadores", 1, 2],
      ["SO", "Sistemas Operativos", 1, 2],
      ["BD", "Bases de Dados", 2, 1],
      ["ES1", "Engenharia de Software I", 2, 1],
      ["IO", "Investigação Operacional", 2, 1],
      ["POO", "Programação Orientada aos Objetos", 2, 1],
      ["P1", "Projeto I", 2, 1],
      ["ABD", "Administração Bases de Dados", 2, 2],
      ["DAW", "Desenvolvimento de Aplicações Web", 2, 2],
      ["ES2", "Engenharia de Software II", 2, 2],
      ["IHM", "Interação Humano-Máquina", 2, 2],
      ["P2", "Projeto II", 2, 2],
      ["GPI", "Gestão de Projetos Informáticos", 3, 1],
      ["IST", "Integração de Sistemas e Tecnologias", 3, 1],
      ["IA", "Inteligência Artificial", 3, 1],
      ["PMU", "Programação Móvel e Ubíqua", 3, 1],
      ["P3", "Projeto III", 3, 1],
      ["EDP", "Ética e Deontologia Profissional", 3, 2],
      ["P4", "Projeto IV", 3, 2],
      ["SSR", "Segurança de Sistemas e Redes", 3, 2],
      ["SAD", "Sistemas de Apoio à Decisão", 3, 2],
      ["TM", "Tecnologias Multimédia", 3, 2],
    ],
  },
  {
    code: "ERSC",
    name: "Engenharia de Redes e Sistemas de Computadores",
    school: "Escola Superior de Tecnologia e Gestão",
    units: [
      ["ALGA", "Álgebra Linear e Geometria Analítica", 1, 1],
      ["AED", "Algoritmos e Estruturas de Dados", 1, 1],
      ["AM", "Análise Matemática", 1, 1],
      ["IERSC", "Introdução à Engenharia de Redes e Sistemas de Computadores", 1, 1],
      ["ISO", "Introdução aos Sistemas Operativos", 1, 1],
      ["SD", "Sistemas Digitais", 1, 1],
      ["ASC", "Arquitetura e Sistemas de Computadores", 1, 2],
      ["CM", "Complementos de Matemática", 1, 2],
      ["EA", "Estatística Aplicada", 1, 2],
      ["FA", "Física Aplicada", 1, 2],
      ["PROG1", "Programação 1", 1, 2],
      ["ST", "Sistemas de Telecomunicações", 1, 2],
      ["AS", "Administração de Sistemas", 2, 1],
      ["BD", "Bases de Dados", 2, 1],
      ["IO", "Investigação Operacional", 2, 1],
      ["PROG2", "Programação 2", 2, 1],
      ["RSC1", "Redes e Serviços de Comunicação 1", 2, 1],
      ["SE", "Sistemas Embebidos", 2, 1],
      ["CSC", "Criptografia e Segurança nas Comunicações", 2, 2],
      ["PGE", "Princípios de Gestão Empresarial", 2, 2],
      ["PSIA", "Processamento de Sinais e Inteligência Artificial", 2, 2],
      ["PW", "Programação Web", 2, 2],
      ["P1", "Projeto 1", 2, 2],
      ["RSC2", "Redes e Serviços de Comunicação 2", 2, 2],
      ["CIB", "Cibersegurança", 3, 1],
      ["GP", "Gestão de Projeto", 3, 1],
      ["PM", "Programação Móvel", 3, 1],
      ["P2", "Projeto 2", 3, 1],
      ["RSC3", "Redes e Serviços de Comunicação 3", 3, 1],
      ["SCF", "Sistemas Ciber-Físicos", 3, 1],
      ["GRS", "Gestão de Redes e Sistemas", 3, 2],
      ["LH", "Laboratório de Hacking", 3, 2],
      ["ELI", "Ética e Legislação Informática", 3, 2],
      ["VRCN", "Virtualização de Redes e Computação na Nuvem", 3, 2],
      ["EST", "Estágio (opcional)", 3, 2],
      ["P3", "Projeto 3 (opcional)", 3, 2],
    ],
  },
  {
    code: "ECG",
    name: "Engenharia da Computação Gráfica e Multimédia",
    school: "Escola Superior de Tecnologia e Gestão",
    units: [
      ["ALGA", "Álgebra Linear e Geometria Analítica", 1, 1],
      ["ASC", "Arquiteturas e Sistemas de Computadores", 1, 1],
      ["DG", "Design Gráfico", 1, 1],
      ["IP", "Introdução à Programação", 1, 1],
      ["PMAT", "Propedêutica da Matemática", 1, 1],
      ["AP", "Algoritmia e Programação", 1, 2],
      ["DM", "Design Multimédia", 1, 2],
      ["MAT", "Matemática", 1, 2],
      ["PA", "Produção Audiovisual", 1, 2],
      ["SO", "Sistemas Operativos", 1, 2],
      ["BD", "Bases de Dados", 2, 1],
      ["MCG", "Matemática para Computação Gráfica", 2, 1],
      ["MP3D", "Modelação e Programação 3D", 2, 1],
      ["OL1", "Opção Livre 1 (opcional)", 2, 1],
      ["FD", "Fotografia Digital (opcional)", 2, 1],
      ["PIG", "Programação de Interfaces Gráficas", 2, 1],
      ["TW", "Tecnologias Web", 2, 1],
      ["ES", "Engenharia de Software", 2, 2],
      ["IHM", "Interação Humano-Máquina", 2, 2],
      ["PW", "Programação Web", 2, 2],
      ["PP", "Projeto de Programação", 2, 2],
      ["RCIB", "Redes e Cibersegurança", 2, 2],
      ["EIA", "Elementos de Inteligência Artificial", 3, 1],
      ["PMU", "Programação Móvel e Ubíqua", 3, 1],
      ["PD", "Projeto e Desenvolvimento", 3, 1],
      ["RVAM", "Realidade Virtual, Aumentada e Mista", 3, 1],
      ["SM", "Sistemas Multimédia", 3, 1],
      ["CG", "Computação Gráfica", 3, 2],
      ["OL2", "Opção Livre 2 (opcional)", 3, 2],
      ["EMP", "Empreendedorismo (opcional)", 3, 2],
      ["OETC", "Organização de Eventos Técnico-Científicos", 3, 2],
      ["SIG", "Sistemas de Informação Geográfica", 3, 2],
      ["TI", "Tecnologias Interativas", 3, 2],
      ["PF", "Projeto Final", 3, 2],
    ],
  },
  {
    code: "EM",
    name: "Engenharia Mecânica",
    school: "Escola Superior de Tecnologia e Gestão",
    units: [
      ["AM", "Análise Matemática", 1, 1],
      ["ALGA", "Álgebra Linear e Geometria Analítica", 1, 1],
      ["CM", "Ciência dos Materiais", 1, 1],
      ["DTC", "Desenho Técnico e CAD", 1, 1],
      ["PC", "Programação de Computadores", 1, 1],
      ["MM", "Materiais Metálicos", 1, 2],
      ["DCM", "Desenho de Construção Mecânica", 1, 2],
      ["MNE", "Métodos Numéricos e Estatísticos", 1, 2],
      ["MA1", "Mecânica Aplicada I", 1, 2],
      ["ELM", "Eletricidade e Magnetismo", 1, 2],
      ["PF1", "Processos de Fabrico I", 2, 1],
      ["MMAT", "Mecânica dos Materiais", 2, 1],
      ["MA2", "Mecânica Aplicada II", 2, 1],
      ["TERM", "Termodinâmica", 2, 1],
      ["EI", "Eletrónica e Instrumentação", 2, 1],
      ["PF2", "Processos de Fabrico II", 2, 2],
      ["MT", "Máquinas Térmicas", 2, 2],
      ["EMQ", "Elementos de Máquinas", 2, 2],
      ["MNM", "Materiais Não-Metálicos", 2, 2],
      ["MF1", "Mecânica dos Fluidos I", 2, 2],
      ["MF2", "Mecânica dos Fluidos II", 3, 1],
      ["CFAC", "Concepção e Fabrico Assistido por Computador", 3, 1],
      ["VR", "Vibrações e Ruído", 3, 1],
      ["TC", "Transferência de Calor", 3, 1],
      ["SPH", "Sistemas Pneumáticos e Hidráulicos", 3, 1],
      ["MI", "Manutenção Industrial", 3, 2],
      ["AC", "Automação e Controlo", 3, 2],
      ["GI", "Gestão Industrial", 3, 2],
      ["PROJ", "Projeto", 3, 2],
      ["CN", "Construção Naval (opcional)", 3, 2],
      ["TA", "Tecnologia Automóvel (opcional)", 3, 2],
      ["ER", "Energias Renováveis (opcional)", 3, 2],
      ["EEI", "Eficiência Energética na Indústria (opcional)", 3, 2],
    ],
  },
];

async function seed() {
  const db = await connectMongo();
  await ensureIndexes(db);
  const c = getCollections(db);
  const now = new Date();

  // 1. Semestre letivo ativo (1.º semestre 2025/26 · 15 semanas)
  const termResult = await c.academicTerms.findOneAndUpdate(
    { academicYear: "2025/26", semester: 1 },
    {
      $setOnInsert: {
        _id: new ObjectId(),
        academicYear: "2025/26",
        semester: 1,
        startDate: new Date("2025-09-15T00:00:00.000Z"),
        endDate: new Date("2025-12-28T23:59:59.000Z"),
        totalWeeks: 15,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  if (!termResult) {
    throw new Error("Falha ao criar/obter o semestre letivo.");
  }

  // 2. Cursos oficiais ESTG · UNIPVC e respetivas Unidades Curriculares
  let totalUnits = 0;

  for (const course of IPVC_COURSES) {
    const courseResult = await c.courses.findOneAndUpdate(
      { institution: "UNIPVC", code: course.code },
      {
        $setOnInsert: {
          _id: new ObjectId(),
          name: course.name,
          code: course.code,
          school: course.school,
          institution: "UNIPVC",
          yearsCount: 3,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true, returnDocument: "after" }
    );

    if (!courseResult) {
      throw new Error(`Falha ao criar/obter o curso ${course.code}.`);
    }

    for (const [acronym, name, curricularYear, semester] of course.units) {
      await c.courseUnits.updateOne(
        { courseId: courseResult._id, acronym },
        {
          $setOnInsert: {
            _id: new ObjectId(),
            courseId: courseResult._id,
            name,
            acronym,
            curricularYear,
            semester,
            classes: [...DEFAULT_CLASSES],
            teacherIds: [],
            createdAt: now,
            updatedAt: now,
          },
        },
        { upsert: true }
      );
      totalUnits += 1;
    }
  }

  console.log(
    `[seed] Catálogo oficial IPVC pronto (${IPVC_COURSES.length} cursos, ${totalUnits} UCs).`
  );
}

seed()
  .catch((error) => {
    console.error("[seed] Erro ao executar seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectMongo();
  });
