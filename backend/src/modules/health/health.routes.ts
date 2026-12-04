import { Elysia } from "elysia";
import { pingMongo } from "../../db/mongo";
import type { ApiResponse, HealthStatus } from "../../types/api";

// health check: diz se a api esta a correr e se o mongo responde
// e publica, nao precisa de sessao
export const healthRoutes = new Elysia({ prefix: "/health", tags: ["Sistema"] }).get(
  "/",
  async (): Promise<ApiResponse<HealthStatus>> => {
    const dbConnected = await pingMongo();

    return {
      data: {
        status: dbConnected ? "ok" : "degraded",
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        services: {
          database: dbConnected ? "connected" : "disconnected",
        },
      },
    };
  },
  {
    detail: {
      summary: "Estado do serviço",
      description: "Verifica a disponibilidade da API e da ligação ao MongoDB.",
    },
  }
);
