import { cors } from "@elysiajs/cors";
import { openapi } from "@elysiajs/openapi";
import { Elysia } from "elysia";
import { env } from "./config/env";
import { auth } from "./lib/auth";
import { AppError } from "./lib/errors";
import { apiError } from "./lib/http";
import { assessmentsRoutes } from "./modules/assessments/assessments.routes";
import { avatarsRoutes } from "./modules/avatars/avatars.routes";
import { chatRoutes } from "./modules/chat/chat.routes";
import { classRoutes } from "./modules/class/class.routes";
import { electionsRoutes } from "./modules/elections/elections.routes";
import { healthRoutes } from "./modules/health/health.routes";
import { notificationsRoutes } from "./modules/notifications/notifications.routes";
import { profileRoutes } from "./modules/profile/profile.routes";
import { proposalsRoutes } from "./modules/proposals/proposals.routes";
import type { ApiErrorResponse } from "./types/api";
import { socketEngine } from "./ws/socket";

// cria a aplicacao elysia com todas as rotas, por esta ordem:
// - serveFrontend: so em producao, responde aos pedidos das paginas do frontend
// - onError: trata os erros de todas as rotas e responde sempre no formato da api
//   (tem de vir primeiro, o elysia so aplica os hooks as rotas registadas depois)
// - cors: so o frontend pode chamar a api, com cookies (credentials)
// - openapi: documentacao automatica da api em /docs
// - better auth em /api/auth (registo, login, logout, sessao e admin)
// - socket.io: os pedidos em /socket.io passam para o motor do socket
// - api rest em /api/v1
export function createApp(serveFrontend?: (request: Request) => Response | undefined) {
  return new Elysia({ name: "unisync-api" })
    .onRequest(({ request }) => serveFrontend?.(request))
    .onError(({ code, error, set }): ApiErrorResponse => {
      if (error instanceof AppError) {
        set.status = error.status;
        return apiError(error.code, error.message, error.details);
      }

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
    })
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
        .use(profileRoutes)
        .use(avatarsRoutes)
        .use(notificationsRoutes)
        .use(electionsRoutes)
        .use(classRoutes)
        .use(chatRoutes)
    );
}
