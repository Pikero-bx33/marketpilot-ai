import "server-only";

import { MongoClient } from "mongodb";

const mongoGlobal = globalThis as typeof globalThis & { marketPilotMongo?: MongoClient };

export function getMongoClient() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return null;

  mongoGlobal.marketPilotMongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5_000 });
  return mongoGlobal.marketPilotMongo;
}
