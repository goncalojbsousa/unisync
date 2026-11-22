import { Elysia } from "elysia";
import type { UserRole } from "../db/models";
import { auth } from "../lib/auth";

// dados do utilizador autenticado que as rotas e os servicos usam
export interface RequestActor {
  id: string;
  name: string;
  role: string;
}

// verifica se o utilizador tem um dos papeis indicados
// exemplo: hasRole(actor, "teacher", "admin")
export function hasRole(actor: RequestActor, ...roles: UserRole[]): boolean {
  return roles.includes(actor.role as UserRole);
}

// macro requireAuth: uma rota com requireAuth: true so corre com sessao valida
// le o cookie do pedido, valida a sessao no better auth e entrega user, session e actor a rota
// sem sessao responde logo 401
export const authPlugin = new Elysia({ name: "auth-plugin" }).macro({
  requireAuth: {
    async resolve({ status, request: { headers } }) {
      const session = await auth.api.getSession({ headers });

      if (!session) {
        return status(401, {
          error: {
            code: "UNAUTHORIZED",
            message: "Sessão inválida ou inexistente.",
          },
        });
      }

      // versao simples do utilizador, com papel student por defeito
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
});
