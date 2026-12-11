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

export function getSidebarSections(visibleItems: NavItem[]): NavSection[] {
  const sections: NavSection[] = [
    {
      id: "geral",
      title: "NAVEGAÇÃO",
      items: visibleItems.filter((item) => item.section === "geral"),
    },
  ];

  const teacherItems = visibleItems.filter((item) => item.section === "docencia");
  if (teacherItems.length > 0) {
    sections.push({ id: "docencia", title: "DOCÊNCIA", items: teacherItems });
  }

  const adminItems = visibleItems.filter((item) => item.section === "administracao");
  if (adminItems.length > 0) {
    sections.push({ id: "administracao", title: "ADMINISTRAÇÃO", items: adminItems });
  }

  return sections;
}

export function isNavItemActive(itemId: NavItemId, activePath: string): boolean {
  if (itemId === "calendario") return activePath === "/";
  if (itemId === "avaliacoes") return activePath.startsWith("/avaliacoes");
  if (itemId === "turma")
    return activePath.startsWith("/turma") || activePath.startsWith("/eleicao");
  if (itemId === "conversas") return activePath.startsWith("/conversas");
  if (itemId === "docente") return activePath.startsWith("/docente");
  if (itemId === "admin-utilizadores") return activePath.startsWith("/admin/utilizadores");
  if (itemId === "admin-avaliacoes") return activePath.startsWith("/admin/avaliacoes");
  if (itemId === "perfil") return activePath.startsWith("/perfil");
  return false;
}
