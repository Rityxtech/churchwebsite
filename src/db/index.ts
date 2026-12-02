import { Pool } from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
  drizzleDb?: NodePgDatabase<typeof schema>;
};

export function hasDatabaseConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0
  );
}

export function getDb(): NodePgDatabase<typeof schema> {
  if (!hasDatabaseConfigured()) {
    throw new Error(
      "DATABASE_URL is not configured. Set DATABASE_URL in .env.local or Vercel Environment Variables."
    );
  }

  if (!globalForDb.drizzleDb) {
    const connectionString = process.env.DATABASE_URL!;
    const needsSsl =
      connectionString.includes("sslmode=require") ||
      connectionString.includes("rds.amazonaws.com") ||
      process.env.NODE_ENV === "production";

    const pool =
      globalForDb.pgPool ??
      new Pool({
        connectionString: connectionString.replace(/[?&]sslmode=[^&]+/i, ""),
        max: 5,
        ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
      });

    globalForDb.pgPool = pool;
    globalForDb.drizzleDb = drizzle(pool, { schema });
  }

  return globalForDb.drizzleDb;
}
