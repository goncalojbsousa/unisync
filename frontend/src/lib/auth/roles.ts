export type UserRole = "student" | "delegate" | "teacher" | "admin";

/** Utilizador da sessão, disponível em todas as páginas em `page.data.user`. */
export interface SessionUser {
  id: string;
  name: string;
  image?: string | null;
  role?: string | null;
}

/** Converte o papel guardado na conta; um papel vazio ou desconhecido conta como estudante. */
export function normalizeRole(role: string | null | undefined): UserRole {
  if (role === "delegate" || role === "teacher" || role === "admin") return role;
  return "student";
}

/** Indica se o utilizador da sessão tem um dos papéis indicados. */
export function userHasRole(user: SessionUser | null, ...roles: UserRole[]): boolean {
  return user !== null && roles.includes(user.role as UserRole);
}
