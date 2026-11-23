export type UserRole = "student" | "delegate" | "teacher" | "admin";

/** Indica se o utilizador da sessão (`page.data.user`) tem um dos papéis indicados. */
export function userHasRole(user: unknown, ...roles: UserRole[]): boolean {
  const role = (user as { role?: string } | null)?.role;
  return roles.includes(role as UserRole);
}
