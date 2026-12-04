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

// Macros de autenticação e autorização para as rotas Elysia
export const authPlugin = new Elysia({ name: "auth-plugin" }).macro({
  requireAuth: {
    async resolve({ status, request: { headers } }) {
      const session = await auth.api.getSession({ headers });

      if (!session) {
        return status(401, apiError("UNAUTHORIZED", "Sessão inválida ou inexistente."));
      }

      const actor: RequestActor = {
        id: session.user.id,
        name: session.user.name || "Estudante",
        role: session.user.role ?? "student",
      };

      return {
        user: session.user,
        session: session.session,
        actor,
      };
    },
  },
  requireRoles(roles: UserRole[]) {
    return {
      async resolve({ status, request: { headers } }) {
        const session = await auth.api.getSession({ headers });

        if (!session) {
          return status(401, apiError("UNAUTHORIZED", "Sessão inválida ou inexistente."));
        }

        const actor: RequestActor = {
          id: session.user.id,
          name: session.user.name || "Estudante",
          role: session.user.role ?? "student",
        };

        if (!hasRole(actor, ...roles)) {
          return status(403, apiError("FORBIDDEN", "Não tens permissão para realizar esta ação."));
        }

        return {
          user: session.user,
          session: session.session,
          actor,
        };
      },
    };
  },
});
