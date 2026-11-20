import { COURSE_OPTIONS } from "$lib/auth/constants";

export type CourseCode = "EI" | "ERSC" | "ECG" | "EM";

export interface CourseUnitOption {
  id: string;
  courseId: CourseCode;
  acronym: string;
  name: string;
  curricularYear: 1 | 2 | 3;
  semester: 1 | 2;
  ects: number;
  classes: string[];
}

export interface SelectedUnit {
  unitId: string;
  acronym: string;
  name: string;
  curricularYear: number;
  className: string;
  isRetake: boolean;
}

export const DEFAULT_CLASSES = ["Turma A", "Turma B", "Turma C"] as const;

function makeUnits(
  courseId: CourseCode,
  items: ReadonlyArray<readonly [string, string, 1 | 2 | 3, 1 | 2, number]>
): CourseUnitOption[] {
  return items.map(([acronym, name, curricularYear, semester, ects]) => ({
    id: `${courseId.toLowerCase()}-${acronym.toLowerCase()}`,
    courseId,
    acronym,
    name,
    curricularYear,
    semester,
    ects,
    classes: [...DEFAULT_CLASSES],
  }));
}

/**
 * Planos de estudos oficiais da ESTG · IPVC (ipvc.pt/estg/cursos/...).
 */
export const COURSE_UNITS_CATALOG: CourseUnitOption[] = [
  // Engenharia Informática (EI)
  ...makeUnits("EI", [
    // 1.º ano · 1.º semestre
    ["ALGA", "Álgebra Linear e Geometria Analítica", 1, 1, 6],
    ["AED", "Algoritmos e Estruturas de Dados", 1, 1, 6],
    ["AM", "Análise Matemática", 1, 1, 6],
    ["ASC", "Arquiteturas e Sistemas de Computadores", 1, 1, 6],
    ["MD", "Matemática Discreta", 1, 1, 6],
    // 1.º ano · 2.º semestre
    ["EST", "Estatística", 1, 2, 6],
    ["PGE", "Princípios de Gestão Empresarial", 1, 2, 3],
    ["IT", "Inglês Técnico", 1, 2, 3],
    ["PI", "Programação Imperativa", 1, 2, 6],
    ["RC", "Redes de Computadores", 1, 2, 6],
    ["SO", "Sistemas Operativos", 1, 2, 6],
    // 2.º ano · 1.º semestre
    ["BD", "Bases de Dados", 2, 1, 6],
    ["ES1", "Engenharia de Software I", 2, 1, 6],
    ["IO", "Investigação Operacional", 2, 1, 6],
    ["POO", "Programação Orientada aos Objetos", 2, 1, 6],
    ["P1", "Projeto I", 2, 1, 6],
    // 2.º ano · 2.º semestre
    ["ABD", "Administração Bases de Dados", 2, 2, 6],
    ["DAW", "Desenvolvimento de Aplicações Web", 2, 2, 6],
    ["ES2", "Engenharia de Software II", 2, 2, 6],
    ["IHM", "Interação Humano-Máquina", 2, 2, 6],
    ["P2", "Projeto II", 2, 2, 6],
    // 3.º ano · 1.º semestre
    ["GPI", "Gestão de Projetos Informáticos", 3, 1, 3],
    ["IST", "Integração de Sistemas e Tecnologias", 3, 1, 6],
    ["IA", "Inteligência Artificial", 3, 1, 6],
    ["PMU", "Programação Móvel e Ubíqua", 3, 1, 6],
    ["P3", "Projeto III", 3, 1, 9],
    // 3.º ano · 2.º semestre
    ["EDP", "Ética e Deontologia Profissional", 3, 2, 3],
    ["P4", "Projeto IV", 3, 2, 9],
    ["SSR", "Segurança de Sistemas e Redes", 3, 2, 6],
    ["SAD", "Sistemas de Apoio à Decisão", 3, 2, 6],
    ["TM", "Tecnologias Multimédia", 3, 2, 6],
  ]),

  // Engenharia de Redes e Sistemas de Computadores (ERSC)
  ...makeUnits("ERSC", [
    // 1.º ano · 1.º semestre
    ["ALGA", "Álgebra Linear e Geometria Analítica", 1, 1, 6],
    ["AED", "Algoritmos e Estruturas de Dados", 1, 1, 6],
    ["AM", "Análise Matemática", 1, 1, 6],
    ["IERSC", "Introdução à Engenharia de Redes e Sistemas de Computadores", 1, 1, 3],
    ["ISO", "Introdução aos Sistemas Operativos", 1, 1, 6],
    ["SD", "Sistemas Digitais", 1, 1, 3],
    // 1.º ano · 2.º semestre
    ["ASC", "Arquitetura e Sistemas de Computadores", 1, 2, 3],
    ["CM", "Complementos de Matemática", 1, 2, 6],
    ["EA", "Estatística Aplicada", 1, 2, 3],
    ["FA", "Física Aplicada", 1, 2, 6],
    ["PROG1", "Programação 1", 1, 2, 6],
    ["ST", "Sistemas de Telecomunicações", 1, 2, 6],
    // 2.º ano · 1.º semestre
    ["AS", "Administração de Sistemas", 2, 1, 3],
    ["BD", "Bases de Dados", 2, 1, 3],
    ["IO", "Investigação Operacional", 2, 1, 6],
    ["PROG2", "Programação 2", 2, 1, 6],
    ["RSC1", "Redes e Serviços de Comunicação 1", 2, 1, 6],
    ["SE", "Sistemas Embebidos", 2, 1, 6],
    // 2.º ano · 2.º semestre
    ["CSC", "Criptografia e Segurança nas Comunicações", 2, 2, 6],
    ["PGE", "Princípios de Gestão Empresarial", 2, 2, 3],
    ["PSIA", "Processamento de Sinais e Inteligência Artificial", 2, 2, 6],
    ["PW", "Programação Web", 2, 2, 6],
    ["P1", "Projeto 1", 2, 2, 3],
    ["RSC2", "Redes e Serviços de Comunicação 2", 2, 2, 6],
    // 3.º ano · 1.º semestre
    ["CIB", "Cibersegurança", 3, 1, 6],
    ["GP", "Gestão de Projeto", 3, 1, 3],
    ["PM", "Programação Móvel", 3, 1, 3],
    ["P2", "Projeto 2", 3, 1, 6],
    ["RSC3", "Redes e Serviços de Comunicação 3", 3, 1, 6],
    ["SCF", "Sistemas Ciber-Físicos", 3, 1, 6],
    // 3.º ano · 2.º semestre
    ["GRS", "Gestão de Redes e Sistemas", 3, 2, 3],
    ["LH", "Laboratório de Hacking", 3, 2, 6],
    ["ELI", "Ética e Legislação Informática", 3, 2, 3],
    ["VRCN", "Virtualização de Redes e Computação na Nuvem", 3, 2, 6],
    ["EST", "Estágio (opcional)", 3, 2, 12],
    ["P3", "Projeto 3 (opcional)", 3, 2, 12],
  ]),

  // Engenharia da Computação Gráfica e Multimédia (ECG)
  ...makeUnits("ECG", [
    // 1.º ano · 1.º semestre
    ["ALGA", "Álgebra Linear e Geometria Analítica", 1, 1, 6],
    ["ASC", "Arquiteturas e Sistemas de Computadores", 1, 1, 6],
    ["DG", "Design Gráfico", 1, 1, 6],
    ["IP", "Introdução à Programação", 1, 1, 6],
    ["PMAT", "Propedêutica da Matemática", 1, 1, 6],
    // 1.º ano · 2.º semestre
    ["AP", "Algoritmia e Programação", 1, 2, 6],
    ["DM", "Design Multimédia", 1, 2, 6],
    ["MAT", "Matemática", 1, 2, 6],
    ["PA", "Produção Audiovisual", 1, 2, 6],
    ["SO", "Sistemas Operativos", 1, 2, 6],
    // 2.º ano · 1.º semestre
    ["BD", "Bases de Dados", 2, 1, 6],
    ["MCG", "Matemática para Computação Gráfica", 2, 1, 6],
    ["MP3D", "Modelação e Programação 3D", 2, 1, 6],
    ["OL1", "Opção Livre 1 (opcional)", 2, 1, 3],
    ["FD", "Fotografia Digital (opcional)", 2, 1, 3],
    ["PIG", "Programação de Interfaces Gráficas", 2, 1, 6],
    ["TW", "Tecnologias Web", 2, 1, 3],
    // 2.º ano · 2.º semestre
    ["ES", "Engenharia de Software", 2, 2, 6],
    ["IHM", "Interação Humano-Máquina", 2, 2, 6],
    ["PW", "Programação Web", 2, 2, 6],
    ["PP", "Projeto de Programação", 2, 2, 6],
    ["RCIB", "Redes e Cibersegurança", 2, 2, 6],
    // 3.º ano · 1.º semestre
    ["EIA", "Elementos de Inteligência Artificial", 3, 1, 3],
    ["PMU", "Programação Móvel e Ubíqua", 3, 1, 6],
    ["PD", "Projeto e Desenvolvimento", 3, 1, 9],
    ["RVAM", "Realidade Virtual, Aumentada e Mista", 3, 1, 6],
    ["SM", "Sistemas Multimédia", 3, 1, 6],
    // 3.º ano · 2.º semestre
    ["CG", "Computação Gráfica", 3, 2, 6],
    ["OL2", "Opção Livre 2 (opcional)", 3, 2, 3],
    ["EMP", "Empreendedorismo (opcional)", 3, 2, 3],
    ["OETC", "Organização de Eventos Técnico-Científicos", 3, 2, 3],
    ["SIG", "Sistemas de Informação Geográfica", 3, 2, 3],
    ["TI", "Tecnologias Interativas", 3, 2, 6],
    ["PF", "Projeto Final", 3, 2, 9],
  ]),

  // Engenharia Mecânica (EM)
  ...makeUnits("EM", [
    // 1.º ano · 1.º semestre
    ["AM", "Análise Matemática", 1, 1, 6],
    ["ALGA", "Álgebra Linear e Geometria Analítica", 1, 1, 6],
    ["CM", "Ciência dos Materiais", 1, 1, 6],
    ["DTC", "Desenho Técnico e CAD", 1, 1, 6],
    ["PC", "Programação de Computadores", 1, 1, 6],
    // 1.º ano · 2.º semestre
    ["MM", "Materiais Metálicos", 1, 2, 6],
    ["DCM", "Desenho de Construção Mecânica", 1, 2, 6],
    ["MNE", "Métodos Numéricos e Estatísticos", 1, 2, 6],
    ["MA1", "Mecânica Aplicada I", 1, 2, 6],
    ["ELM", "Eletricidade e Magnetismo", 1, 2, 6],
    // 2.º ano · 1.º semestre
    ["PF1", "Processos de Fabrico I", 2, 1, 6],
    ["MMAT", "Mecânica dos Materiais", 2, 1, 6],
    ["MA2", "Mecânica Aplicada II", 2, 1, 6],
    ["TERM", "Termodinâmica", 2, 1, 6],
    ["EI", "Eletrónica e Instrumentação", 2, 1, 6],
    // 2.º ano · 2.º semestre
    ["PF2", "Processos de Fabrico II", 2, 2, 6],
    ["MT", "Máquinas Térmicas", 2, 2, 6],
    ["EMQ", "Elementos de Máquinas", 2, 2, 6],
    ["MNM", "Materiais Não-Metálicos", 2, 2, 6],
    ["MF1", "Mecânica dos Fluidos I", 2, 2, 6],
    // 3.º ano · 1.º semestre
    ["MF2", "Mecânica dos Fluidos II", 3, 1, 6],
    ["CFAC", "Concepção e Fabrico Assistido por Computador", 3, 1, 6],
    ["VR", "Vibrações e Ruído", 3, 1, 6],
    ["TC", "Transferência de Calor", 3, 1, 6],
    ["SPH", "Sistemas Pneumáticos e Hidráulicos", 3, 1, 6],
    // 3.º ano · 2.º semestre
    ["MI", "Manutenção Industrial", 3, 2, 6],
    ["AC", "Automação e Controlo", 3, 2, 6],
    ["GI", "Gestão Industrial", 3, 2, 6],
    ["PROJ", "Projeto", 3, 2, 6],
    ["CN", "Construção Naval (opcional)", 3, 2, 6],
    ["TA", "Tecnologia Automóvel (opcional)", 3, 2, 6],
    ["ER", "Energias Renováveis (opcional)", 3, 2, 6],
    ["EEI", "Eficiência Energética na Indústria (opcional)", 3, 2, 6],
  ]),
];

export function getUnitsByCourse(courseId: string): CourseUnitOption[] {
  return COURSE_UNITS_CATALOG.filter((unit) => unit.courseId === courseId);
}

export function getClassesForUnit(unitId: string): string[] {
  const found = COURSE_UNITS_CATALOG.find((item) => item.id === unitId);
  return found ? found.classes : [...DEFAULT_CLASSES];
}

export function toSelectedUnit(
  unit: CourseUnitOption,
  studentYear: number,
  className = unit.classes[0] ?? "Turma A"
): SelectedUnit {
  return {
    unitId: unit.id,
    acronym: unit.acronym,
    name: unit.name,
    curricularYear: unit.curricularYear,
    className,
    isRetake: unit.curricularYear < studentYear,
  };
}

export function getCourseLabel(courseId: string): string {
  return COURSE_OPTIONS.find((item) => item.value === courseId)?.label ?? "Engenharia Informática";
}

export function formatCourseHeader(courseId: string, curricularYear: number): string {
  return `${getCourseLabel(courseId)} · ${curricularYear}.º ano`;
}

export function getUserInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "US"
  );
}
