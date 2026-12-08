export type UserRole = "student" | "delegate" | "teacher" | "admin";

/** Endereço da fotografia do utilizador da sessão, ou null se não tiver. */
export function getUserImage(user: unknown): string | null {
  return (user as { image?: string | null } | null)?.image ?? null;
}

/** Indica se o utilizador da sessão (`page.data.user`) tem um dos papéis indicados. */
export function userHasRole(user: unknown, ...roles: UserRole[]): boolean {
  const role = (user as { role?: string } | null)?.role;
  return roles.includes(role as UserRole);
}
