import { authClient } from "$lib/auth/client";
import type { UserRole } from "$lib/auth/roles";

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  banned: boolean;
  banReason?: string | null;
  createdAt?: string | Date;
}

export const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: "student", label: "Estudante" },
  { value: "delegate", label: "Delegado" },
  { value: "teacher", label: "Docente" },
  { value: "admin", label: "Administrador" },
];

function normalizeRole(role: string | null | undefined): UserRole {
  if (role === "delegate" || role === "teacher" || role === "admin") return role;
  return "student";
}

function mapRawUser(raw: Record<string, unknown>): ManagedUser {
  return {
    id: String(raw.id ?? ""),
    name: String(raw.name ?? "Utilizador"),
    email: String(raw.email ?? ""),
    role: normalizeRole(typeof raw.role === "string" ? raw.role : undefined),
    banned: Boolean(raw.banned),
    banReason: typeof raw.banReason === "string" ? raw.banReason : null,
    createdAt: raw.createdAt as string | Date | undefined,
  };
}

export async function listManagedUsers(): Promise<ManagedUser[]> {
  const result = await authClient.admin.listUsers({
    query: {
      limit: 200,
      sortBy: "createdAt",
      sortDirection: "desc",
    },
  });

  if (result.error) {
    throw new Error(result.error.message || "Erro ao carregar utilizadores.");
  }

  const rawUsers = (result.data?.users ?? []) as unknown as Array<Record<string, unknown>>;
  return rawUsers.map(mapRawUser);
}

export async function createManagedUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<ManagedUser> {
  const result = await authClient.admin.createUser({
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
    role: input.role as "user" | "admin",
  });

  if (result.error) {
    throw new Error(result.error.message || "Não foi possível criar o utilizador.");
  }

  return mapRawUser((result.data?.user ?? {}) as unknown as Record<string, unknown>);
}

export async function updateManagedUserRole(userId: string, role: UserRole): Promise<void> {
  const result = await authClient.admin.setRole({
    userId,
    role: role as "user" | "admin",
  });

  if (result.error) {
    throw new Error(result.error.message || "Não foi possível alterar o papel.");
  }
}

export async function toggleManagedUserBan(userId: string, shouldBan: boolean): Promise<void> {
  const result = shouldBan
    ? await authClient.admin.banUser({
        userId,
        banReason: "Conta suspensa pela administração.",
      })
    : await authClient.admin.unbanUser({ userId });

  if (result.error) {
    throw new Error(
      result.error.message ||
        (shouldBan ? "Não foi possível suspender a conta." : "Não foi possível reativar a conta.")
    );
  }
}

export async function removeManagedUser(userId: string): Promise<void> {
  const result = await authClient.admin.removeUser({ userId });
  if (result.error) {
    throw new Error(result.error.message || "Não foi possível remover o utilizador.");
  }
}
