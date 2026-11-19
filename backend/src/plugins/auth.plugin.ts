import { Elysia } from "elysia";
import { auth } from "../lib/auth";

export interface RequestActor {
  id: string;
  name: string;
  role: string;
}

export async function resolveOptionalActor(headers: Headers): Promise<RequestActor> {
  const session = await auth.api.getSession({ headers });
  if (session?.user) {
    return {
      id: session.user.id,
      name: session.user.name || "Estudante",
      role: (session.user as { role?: string }).role ?? "student",
    };
  }
  return {
    id: "dev-student",
    name: "Estudante",
    role: "student",
  };
}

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

      return {
        user: session.user,
        session: session.session,
      };
    },
  },
});
