import { authClient } from "$lib/auth/client";
import type { UserRole } from "$lib/auth/roles";

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image: string | null;
  banned: boolean;
  banReason?: string | null;
  studentNumber?: string | null;
  courseId?: string | null;
  curricularYear?: number | null;
  isWorkingStudent?: boolean;
  createdAt?: string | Date;
}

export interface UpdateManagedUserInput {
  name: string;
  email: string;
  role?: UserRole;
  studentNumber?: string | null;
  courseId?: string | null;
  curricularYear?: number | null;
  isWorkingStudent?: boolean;
  newPassword?: string;
}

export const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: "student", label: "Estudante" },
  { value: "delegate", label: "Delegado" },
  { value: "teacher", label: "Docente" },
  { value: "admin", label: "Administrador" },
];

export const ROLE_SUMMARY: Record<UserRole, { label: string; description: string }> = {
  student: {
    label: "Estudante",
    description: "Acesso ao calendário pessoal, avaliações da turma e votação em propostas.",
  },
  delegate: {
    label: "Delegado",
    description: "Pode abrir votações de alteração de datas e moderar propostas da turma.",
  },
  teacher: {
    label: "Docente",
    description: "Acesso à vista docente para comparar semanas e confirmar avaliações oficiais.",
  },
  admin: {
    label: "Administrador",
    description: "Controlo total sobre utilizadores, papéis e avaliações da plataforma.",
  },
};

function normalizeRole(role: string | null | undefined): UserRole {
  if (role === "delegate" || role === "teacher" || role === "admin") return role;
  return "student";
}

function mapRawUser(raw: Record<string, unknown>): ManagedUser {
  const year = typeof raw.curricularYear === "number" ? raw.curricularYear : null;
  return {
    id: String(raw.id ?? ""),
    name: String(raw.name ?? "Utilizador"),
    email: String(raw.email ?? ""),
    role: normalizeRole(typeof raw.role === "string" ? raw.role : undefined),
    image: typeof raw.image === "string" ? raw.image : null,
    banned: Boolean(raw.banned),
    banReason: typeof raw.banReason === "string" ? raw.banReason : null,
    studentNumber: typeof raw.studentNumber === "string" ? raw.studentNumber : null,
    courseId: typeof raw.courseId === "string" ? raw.courseId : null,
    curricularYear: year,
    isWorkingStudent: Boolean(raw.isWorkingStudent),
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

export async function updateManagedUser(
  userId: string,
  input: UpdateManagedUserInput
): Promise<ManagedUser> {
  const data: Record<string, unknown> = {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    studentNumber: input.studentNumber?.trim() || null,
    courseId: input.courseId?.trim() || null,
    curricularYear: input.curricularYear ?? null,
    isWorkingStudent: Boolean(input.isWorkingStudent),
  };

  if (input.role) {
    data.role = input.role;
  }

  const result = await authClient.admin.updateUser({
    userId,
    data,
  });

  if (result.error) {
    throw new Error(result.error.message || "Não foi possível atualizar o utilizador.");
  }

  if (input.newPassword && input.newPassword.length > 0) {
    const passwordResult = await authClient.admin.setUserPassword({
      userId,
      newPassword: input.newPassword,
    });

    if (passwordResult.error) {
      throw new Error(
        passwordResult.error.message ||
          "Os dados foram guardados, mas não foi possível atualizar a palavra-passe."
      );
    }
  }

  const raw = (result.data ?? {}) as unknown as Record<string, unknown>;
  const userObj =
    raw.user && typeof raw.user === "object" ? (raw.user as Record<string, unknown>) : raw;
  return mapRawUser({ ...data, id: userId, ...userObj });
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
