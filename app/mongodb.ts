import "server-only";

import { MongoClient } from "mongodb";

const mongoGlobal = globalThis as typeof globalThis & { marketPilotMongo?: Promise<MongoClient> };

export async function getMongoClient() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return null;

  // Share the connection attempt so callers only receive a connected client.
  mongoGlobal.marketPilotMongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5_000 }).connect().catch((error: unknown) => {
    delete mongoGlobal.marketPilotMongo;
    throw error;
  });
  return mongoGlobal.marketPilotMongo;
}
