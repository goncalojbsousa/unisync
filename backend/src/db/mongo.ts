import { type Db, MongoClient } from "mongodb";
import { env } from "../config/env";

// cliente unico do mongodb partilhado por toda a aplicacao
// se o mongo nao responder em 5 segundos, o pedido falha
const mongoClient = new MongoClient(env.mongodbUri, {
  serverSelectionTimeoutMS: 5000,
});

let connected = false;

// devolve a base de dados indicada no MONGODB_URI
export function getDb(): Db {
  return mongoClient.db();
}

// liga ao mongo so uma vez, chamadas seguintes reutilizam a ligacao
export async function connectMongo(): Promise<Db> {
  if (!connected) {
    await mongoClient.connect();
    connected = true;
  }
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
  try {
    await mongoClient.close();
  } finally {
    connected = false;
  }
}
