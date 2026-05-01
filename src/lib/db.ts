import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { env, isDevelopment, isProduction } from "@/lib/env";

declare global {
  var mongooseCache:
    | {
        conn: typeof mongoose | null;
        promise: Promise<typeof mongoose> | null;
        memoryUri: string | null;
      }
    | undefined;
}

const cache = global.mongooseCache ?? { conn: null, promise: null, memoryUri: null };

async function getMongoUri() {
  if (env.MONGODB_URI) {
    return env.MONGODB_URI;
  }

  if (isProduction || env.ALLOW_IN_MEMORY_DB !== "true") {
    throw new Error(
      "MONGODB_URI is required outside local development. In-memory Mongo is disabled."
    );
  }

  if (!isDevelopment) {
    throw new Error("In-memory Mongo is only available in development.");
  }

  if (cache.memoryUri) {
    return cache.memoryUri;
  }

  const memoryServer = await MongoMemoryServer.create({
    instance: { dbName: "self-checkout" },
  });

  cache.memoryUri = memoryServer.getUri();
  return cache.memoryUri;
}

export async function connectToDatabase() {
  if (cache.conn) {
    return cache.conn;
  }

  if (!cache.promise) {
    const uri = await getMongoUri();
    cache.promise = mongoose.connect(uri, {
      dbName: "self-checkout",
    });
  }

  cache.conn = await cache.promise;
  global.mongooseCache = cache;

  return cache.conn;
}
