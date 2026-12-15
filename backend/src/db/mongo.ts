import { type Db, MongoClient } from "mongodb";
import { env } from "../config/env";

// cliente unico do mongodb partilhado por toda a aplicacao
// se o mongo nao responder em 5 segundos, o pedido falha
const mongoClient = new MongoClient(env.mongodbUri, {
  serverSelectionTimeoutMS: 5000,
});

// devolve a base de dados indicada no MONGODB_URI
export function getDb(): Db {
  return mongoClient.db();
}

// liga ao mongo (se ja estiver ligado, o cliente reutiliza a ligacao)
export async function connectMongo(): Promise<Db> {
  await mongoClient.connect();
  return getDb();
}

// verifica se o mongo esta a responder (usado no health check)
export async function pingMongo(): Promise<boolean> {
  try {
    await getDb().command({ ping: 1 });
    return true;
  } catch {
    return false;
  }
}

// fecha a ligacao ao desligar o servidor ou no fim do seed
export async function disconnectMongo(): Promise<void> {
  await mongoClient.close();
}
