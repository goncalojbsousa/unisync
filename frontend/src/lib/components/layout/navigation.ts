export type NavItemId =
  | "calendario"
  | "avaliacoes"
  | "turma"
  | "conversas"
  | "docente"
  | "admin-utilizadores"
  | "admin-avaliacoes"
  | "perfil";

export interface NavItem {
  id: NavItemId;
  label: string;
  shortLabel?: string;
  href: string;
  section: "geral" | "docencia" | "administracao" | "conta";
}

export interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

const ALL_NAV_ITEMS: readonly NavItem[] = [
  { id: "calendario", label: "Calendário", href: "/", section: "geral" },
  { id: "avaliacoes", label: "Avaliações", href: "/avaliacoes", section: "geral" },
  { id: "turma", label: "Turma", href: "/turma", section: "geral" },
  {
    id: "conversas",
    label: "Conversas",
    shortLabel: "Chat",
    href: "/conversas",
    section: "geral",
  },
  {
    id: "docente",
    label: "Vista docente",
    shortLabel: "Docente",
    href: "/docente",
    section: "docencia",
  },
  {
    id: "admin-utilizadores",
    label: "Utilizadores",
    href: "/admin/utilizadores",
    section: "administracao",
  },
  {
    id: "admin-avaliacoes",
    label: "Gerir avaliações",
    shortLabel: "Gerir aval.",
    href: "/admin/avaliacoes",
    section: "administracao",
  },
  { id: "perfil", label: "Perfil", href: "/perfil", section: "conta" },
];

export function getVisibleNavItems(canSeeTeacher: boolean, canSeeAdmin: boolean): NavItem[] {
  return ALL_NAV_ITEMS.filter((item) => {
    if (item.section === "docencia") return canSeeTeacher;
    if (item.section === "administracao") return canSeeAdmin;
    return true;
  });
}

const SIDEBAR_SECTIONS = [
  { id: "geral", title: "NAVEGAÇÃO" },
  { id: "docencia", title: "DOCÊNCIA" },
  { id: "administracao", title: "ADMINISTRAÇÃO" },
] as const;

export function getSidebarSections(visibleItems: NavItem[]): NavSection[] {
  return SIDEBAR_SECTIONS.map((section) => ({
    ...section,
    items: visibleItems.filter((item) => item.section === section.id),
  })).filter((section) => section.items.length > 0);
}

export function isNavItemActive(href: string, activePath: string): boolean {
  return href === "/" ? activePath === "/" : activePath.startsWith(href);
}
