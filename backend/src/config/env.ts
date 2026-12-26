// le uma variavel de ambiente e usa o valor por defeito se nao existir
// se nao houver valor nenhum, o servidor nao arranca
function readEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined || value === "") {
    throw new Error(`Variável de ambiente obrigatória em falta: ${key}`);
  }
  return value;
}

const nodeEnv = readEnv("NODE_ENV", "development");
const isProduction = nodeEnv === "production";

// em desenvolvimento usa o mongo local (docker)
// em producao o MONGODB_URI e obrigatorio, para nunca usar a base de dados local por engano
function readMongodbUri(): string {
  if (!isProduction) return readEnv("MONGODB_URI", "mongodb://localhost:27017/unisync");

  const uri = readEnv("MONGODB_URI");
  // o endereco copiado do atlas nao traz o nome da base de dados
  // e sem ele o mongo guardava tudo numa base de dados chamada "test"
  if (!/^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(uri)) {
    throw new Error(
      "MONGODB_URI inválido: indica o nome da base de dados, por exemplo mongodb+srv://.../unisync"
    );
  }
  return uri;
}

// endereco publico do servico, definido automaticamente pelo render
const renderUrl = process.env.RENDER_EXTERNAL_URL;

// configuracao do servidor, lida uma vez no arranque
// os valores por defeito servem para desenvolvimento local
export const env = {
  isProduction,
  host: readEnv("HOST", "0.0.0.0"),
  port: Number(readEnv("PORT", "3000")),
  // endereco do frontend, usado no cors e no better auth
  webOrigin: readEnv("WEB_ORIGIN", renderUrl ?? "http://localhost:5173"),
  mongodbUri: readMongodbUri(),
  // segredo usado pelo better auth para assinar as sessoes (mudar em producao)
  betterAuthSecret: readEnv(
    "BETTER_AUTH_SECRET",
    "dev-only-secret-change-before-production-32chars"
  ),
  betterAuthUrl: readEnv("BETTER_AUTH_URL", renderUrl ?? "http://localhost:3000"),
} as const;
