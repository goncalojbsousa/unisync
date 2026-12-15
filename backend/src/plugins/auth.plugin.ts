import { Elysia } from "elysia";
import type { UserRole } from "../db/models";
import { auth } from "../lib/auth";
import { apiError } from "../lib/http";

// Dados do utilizador autenticado que as rotas e os serviços usam
export interface RequestActor {
  id: string;
  name: string;
  role: string;
}

// Verifica se o utilizador tem um dos papéis indicados (ex.: hasRole(actor, "teacher", "admin"))
export function hasRole(actor: RequestActor, ...roles: UserRole[]): boolean {
  return roles.includes(actor.role as UserRole);
}

// Lê a sessão do pedido e devolve o utilizador, ou null se não houver sessão válida
export async function getAuthSession(headers: Headers) {
  const session = await auth.api.getSession({ headers });
  if (!session) return null;

  const { user } = session;
  const actor: RequestActor = {
    id: user.id,
    name: user.name || "Estudante",
    role: user.role ?? "student",
  };
  return { user, actor };
}

const UNAUTHORIZED = apiError("UNAUTHORIZED", "Sessão inválida ou inexistente.");

// Macros de autenticação e autorização para as rotas Elysia
export const authPlugin = new Elysia({ name: "auth-plugin" }).macro({
  requireAuth: {
    async resolve({ status, request: { headers } }) {
      const session = await getAuthSession(headers);
      return session ?? status(401, UNAUTHORIZED);
    },
  },
  requireRoles(roles: UserRole[]) {
    return {
      async resolve({ status, request: { headers } }) {
        const session = await getAuthSession(headers);
        if (!session) return status(401, UNAUTHORIZED);
        if (!hasRole(session.actor, ...roles)) {
          return status(403, apiError("FORBIDDEN", "Não tens permissão para realizar esta ação."));
        }
        return session;
      },
    };
  },
});
