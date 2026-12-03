import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync } from "node:fs";

/**
 * Prepares Prisma for the current environment.
 *
 * - Local development/build: keeps the committed SQLite schema.
 * - Vercel: rewrites the datasource to PostgreSQL, pushes the schema and
 *   seeds the catalogue only when the database is empty.
 *
 * SQLite cannot be used on Vercel because serverless functions have a
 * read-only, ephemeral filesystem. A hosted Postgres database is required.
 */

const isVercel = process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
const npx = process.platform === "win32" ? "npx.cmd" : "npx";

function run(command, env = process.env) {
  console.log(`\n$ ${command}`);
  execSync(command, { stdio: "inherit", env });
}

/**
 * Neon's pooled host looks like `ep-xxx-pooler.region.aws.neon.tech` and
 * `prisma db push` must run on the direct host instead. Supabase's pooler
 * cannot be derived safely, so only Neon is rewritten.
 */
function directUrlFor(url) {
  if (!url || !/-pooler\./i.test(url)) return url;

  try {
    const parsed = new URL(url);
    parsed.hostname = parsed.hostname.replace(/-pooler/i, "");
    parsed.searchParams.delete("pgbouncer");
    parsed.searchParams.delete("connection_limit");
    if (!parsed.searchParams.has("sslmode")) {
      parsed.searchParams.set("sslmode", "require");
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

if (!isVercel) {
  run(`${npx} prisma generate`);
  process.exit(0);
}

// Support a plain DATABASE_URL as well as the variables added by the
// Vercel Postgres / Neon integration.
const databaseUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  "";

const explicitDirectUrl =
  process.env.DIRECT_URL || process.env.POSTGRES_URL_NON_POOLING || "";
const directUrl = explicitDirectUrl || directUrlFor(databaseUrl);

if (!/^postgres(ql)?:\/\//.test(databaseUrl)) {
  console.error(`
[deploy] A PostgreSQL DATABASE_URL is required on Vercel.

SQLite (file:./dev.db) cannot work on serverless hosting because the
filesystem is read-only and does not persist between requests.

Fix:
  1. Create a free Postgres database (Neon, Supabase or Vercel Postgres).
  2. Add DATABASE_URL to Vercel -> Project -> Settings -> Environment Variables
     for Production, Preview and Development.
     Use the direct connection string so the tables can be created.
  3. Add AUTH_SECRET (any long random string) as well.
  4. Redeploy.
`);
  process.exit(1);
}

process.env.DATABASE_URL = databaseUrl;

const source = readFileSync("prisma/schema.prisma", "utf8");
const deploySchema = source.replace(/provider\s*=\s*"sqlite"/, 'provider = "postgresql"');

if (!deploySchema.includes('provider = "postgresql"')) {
  console.error("[deploy] Could not prepare the PostgreSQL schema from prisma/schema.prisma.");
  process.exit(1);
}

writeFileSync("prisma/schema.deploy.prisma", deploySchema);
console.log("[deploy] Using PostgreSQL datasource for Vercel.");

try {
  run(`${npx} prisma generate --schema prisma/schema.deploy.prisma`);

  // DDL should run against a direct connection, not a transaction pooler.
  const pushEnv = { ...process.env, DATABASE_URL: directUrl };
  run(`${npx} prisma db push --schema prisma/schema.deploy.prisma --skip-generate`, pushEnv);

  const seedEnv = {
    ...process.env,
    DATABASE_URL: directUrl,
    SEED_IF_EMPTY: "1",
  };
  run(`${npx} tsx prisma/seed.ts`, seedEnv);
} finally {
  rmSync("prisma/schema.deploy.prisma", { force: true });
}
