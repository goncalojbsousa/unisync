import { type Db, MongoClient } from "mongodb";
import { env } from "../config/env";

export const mongoClient = new MongoClient(env.mongodbUri, {
  serverSelectionTimeoutMS: 5000,
});

let connected = false;

export function getDb(): Db {
  return mongoClient.db();
}

export async function connectMongo(): Promise<Db> {
  if (!connected) {
    await mongoClient.connect();
    connected = true;
  }
  return getDb();
}

export async function pingMongo(): Promise<boolean> {
  try {
    await getDb().command({ ping: 1 });
    return true;
  } catch {
    return false;
  }
}

export async function disconnectMongo(): Promise<void> {
  if (connected) {
    await mongoClient.close();
    connected = false;
  }
}
