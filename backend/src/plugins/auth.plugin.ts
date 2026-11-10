import { Elysia } from "elysia";
import { auth } from "../lib/auth";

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
