import { createApp } from "./app";
import { env } from "./config/env";
import { ensureIndexes } from "./db/indexes";
import { connectMongo, disconnectMongo } from "./db/mongo";
import { io, socketEngine } from "./ws/socket";

async function bootstrap() {
  try {
    await connectMongo();
    await ensureIndexes();
    console.log("[db] Ligado ao MongoDB e índices verificados com sucesso.");
  } catch (error) {
    console.warn(
      "[db] Não foi possível ligar ao MongoDB no arranque. Inicia o container com `bun run db:up`.",
      error instanceof Error ? error.message : error
    );
  }

  const app = createApp();
  const { websocket } = socketEngine.handler();

  app.listen(
    {
      hostname: env.host,
      port: env.port,
      idleTimeout: 30,
      websocket: websocket as unknown as Bun.WebSocketHandler<unknown>,
    },
    (server) => {
      console.log(`[api] UniSync API disponível em http://${server.hostname}:${server.port}`);
      console.log(`[api] Documentação OpenAPI em http://${server.hostname}:${server.port}/docs`);
      console.log(`[ws]  Socket.IO ativo em /socket.io/`);
    }
  );

  const shutdown = async (signal: string) => {
    console.log(`\n[api] A encerrar servidor (${signal})...`);
    await io.close();
    await disconnectMongo();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

void bootstrap();
