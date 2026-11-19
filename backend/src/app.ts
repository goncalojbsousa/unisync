import { cors } from "@elysiajs/cors";
import { openapi } from "@elysiajs/openapi";
import { Elysia } from "elysia";
import { env } from "./config/env";
import { auth } from "./lib/auth";
import { apiError } from "./lib/http";
import { assessmentsRoutes } from "./modules/assessments/assessments.routes";
import { healthRoutes } from "./modules/health/health.routes";
import { proposalsRoutes } from "./modules/proposals/proposals.routes";
import { authPlugin } from "./plugins/auth.plugin";
import type { ApiErrorResponse } from "./types/api";
import { socketEngine } from "./ws/socket";

export function createApp() {
  return new Elysia({ name: "unisync-api" })
    .use(
      cors({
        origin: env.webOrigin,
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
      })
    )
    .use(
      openapi({
        path: "/docs",
        documentation: {
          info: {
            title: "UniSync API",
            version: "0.1.0",
            description: "API REST do projeto UniSync (Bun + Elysia + Better Auth + MongoDB).",
          },
        },
      })
    )
    .use(authPlugin)
    .mount(auth.handler)
    .all("/socket.io/*", ({ request, server }) => {
      if (!server) {
        return new Response("WebSocket server indisponível", { status: 503 });
      }
      return socketEngine.handleRequest(request, server);
    })
    .group("/api/v1", (api) =>
      api
        .use(healthRoutes)
        .use(assessmentsRoutes)
        .use(proposalsRoutes)
        .get(
          "/me",
          ({ user }) => ({
            data: user,
          }),
          {
            requireAuth: true,
            detail: {
              tags: ["Auth"],
              summary: "Utilizador autenticado atual",
            },
          }
        )
    )
    .onError(({ code, error, set }): ApiErrorResponse => {
      if (code === "NOT_FOUND") {
        set.status = 404;
        return apiError("NOT_FOUND", "Recurso não encontrado.");
      }

      if (code === "VALIDATION") {
        set.status = 400;
        return apiError("VALIDATION_ERROR", "Dados de entrada inválidos.", error.message);
      }

      console.error("[api] Erro inesperado:", error);
      set.status = 500;
      return apiError("INTERNAL_SERVER_ERROR", "Erro interno no servidor.");
    });
}
