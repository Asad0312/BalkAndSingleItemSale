import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * Resolve the database URL from the first available environment variable.
 *
 * Locally we set DATABASE_URL (SQLite). On Vercel the Neon/Postgres
 * integration may only provide POSTGRES_PRISMA_URL / POSTGRES_URL, so fall
 * back to those instead of crashing at runtime.
 */
const datasourceUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
