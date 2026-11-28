// le uma variavel de ambiente e usa o valor por defeito se nao existir
// se nao houver valor nenhum, o servidor nao arranca
function readEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined || value === "") {
    throw new Error(`Variável de ambiente obrigatória em falta: ${key}`);
  }
  return value;
}

// configuracao do servidor, lida uma vez no arranque
// os valores por defeito servem para desenvolvimento local
export const env = {
  nodeEnv: readEnv("NODE_ENV", "development"),
  host: readEnv("HOST", "0.0.0.0"),
  port: Number(readEnv("PORT", "3000")),
  // endereco do frontend, usado no cors e no better auth
  webOrigin: readEnv("WEB_ORIGIN", "http://localhost:5173"),
  mongodbUri: readEnv("MONGODB_URI", "mongodb://localhost:27017/unisync"),
  // segredo usado pelo better auth para assinar as sessoes (mudar em producao)
  betterAuthSecret: readEnv(
    "BETTER_AUTH_SECRET",
    "dev-only-secret-change-before-production-32chars"
  ),
  betterAuthUrl: readEnv("BETTER_AUTH_URL", "http://localhost:3000"),
} as const;
