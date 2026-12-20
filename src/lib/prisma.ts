import { copyFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PrismaClient } from "@/generated/prisma";

const PRISMA_CLIENT_VERSION = "payment-settings-v1";
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaClientVersion?: string;
};

function demoDatabaseUrl() {
  const target = path.join(tmpdir(), "bulkly-demo.db");

  try {
    if (!existsSync(target)) {
      const source = path.join(process.cwd(), "prisma", "demo.db");
      copyFileSync(source, target);
      console.log("[demo] Prepared bundled demo database at", target);
    }
    return `file:${target.replace(/\\/g, "/")}`;
  } catch (error) {
    console.error("[demo] Could not prepare the demo database:", error);
    return undefined;
  }
}

/**
 * Resolve the database URL from the first available environment variable.
 *
 * Locally we set DATABASE_URL (SQLite). On Vercel the Neon/Postgres
 * integration may only provide POSTGRES_PRISMA_URL / POSTGRES_URL, so fall
 * back to those. Production requires PostgreSQL; preview builds that somehow
 * bypass the build check still avoid writing to the read-only filesystem by
 * copying a bundled catalogue DB into /tmp.
 */
function resolveDatasourceUrl() {
  const configured =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL;

  if (configured) return configured;
  if (!process.env.VERCEL) return undefined;
  if (process.env.VERCEL_ENV === "production" && process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL must point to PostgreSQL in production.");
  }

  return demoDatabaseUrl();
}

const datasourceUrl = resolveDatasourceUrl();

if (globalForPrisma.prisma && globalForPrisma.prismaClientVersion !== PRISMA_CLIENT_VERSION) {
  void globalForPrisma.prisma.$disconnect().catch(() => undefined);
  globalForPrisma.prisma = undefined;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaClientVersion = PRISMA_CLIENT_VERSION;
}
