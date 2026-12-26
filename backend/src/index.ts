import { createApp } from "./app";
import { env } from "./config/env";
import { ensureIndexes } from "./db/indexes";
import { connectMongo, disconnectMongo } from "./db/mongo";
import { createFrontendHandler } from "./lib/frontend";
import { registerChatSocket } from "./modules/chat/chat.socket";
import {
  closeExpiredElections,
  notifyClosingElections,
} from "./modules/elections/elections.lifecycle";
import {
  closeExpiredProposals,
  notifyClosingProposals,
} from "./modules/proposals/proposals.lifecycle";
import { io, socketEngine } from "./ws/socket";

const EXPIRY_CHECK_INTERVAL_MS = 60_000;

// arranque do servidor: liga ao mongo, cria os indices e abre a porta http
async function bootstrap() {
  // sem mongo: em producao o servidor nao arranca, em desenvolvimento arranca na mesma e avisa
  try {
    await connectMongo();
    await ensureIndexes();
    console.log("[db] Ligado ao MongoDB e índices verificados com sucesso.");
  } catch (error) {
    if (env.isProduction) {
      console.error(
        "[db] Não foi possível ligar ao MongoDB. Confirma o MONGODB_URI e os IPs autorizados no Atlas.",
        error instanceof Error ? error.message : error
      );
      process.exit(1);
    }
    console.warn(
      "[db] Não foi possível ligar ao MongoDB no arranque. Inicia o container com `bun run db:up`.",
      error instanceof Error ? error.message : error
    );
  }

  const serveFrontend = env.isProduction ? await createFrontendHandler() : undefined;
  const app = createApp(serveFrontend);
  registerChatSocket();
  // o socket.io usa o mesmo servidor http do bun para os websockets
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

  // verifica periodicamente os prazos: fecha o que expirou e avisa do que está quase a fechar
  const expiryTimer = setInterval(() => {
    void Promise.all([
      closeExpiredProposals(),
      closeExpiredElections(),
      notifyClosingProposals(),
      notifyClosingElections(),
    ]).catch((error) => console.error("[lifecycle] Erro ao verificar prazos:", error));
  }, EXPIRY_CHECK_INTERVAL_MS);

  // ao parar o servidor (ctrl+c) fecha o socket.io e a ligacao ao mongo
  const shutdown = async (signal: string) => {
    console.log(`\n[api] A encerrar servidor (${signal})...`);
    clearInterval(expiryTimer);
    await io.close();
    await disconnectMongo();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

void bootstrap();
