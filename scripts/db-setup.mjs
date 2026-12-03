import { execSync } from "node:child_process";
import {
  copyFileSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

/**
 * Prepares Prisma for the current environment.
 *
 * - Local development/build: keeps the committed SQLite schema.
 * - Vercel + PostgreSQL: rewrites the datasource to PostgreSQL, pushes the
 *   schema and seeds the catalogue only when the database is empty.
 * - Vercel without PostgreSQL: builds a self-contained demo SQLite database
 *   and bundles it with the deployment. The site then runs in demo mode.
 *
 * SQLite cannot be persisted on Vercel because the filesystem is read-only
 * and ephemeral. Demo mode copies the bundled database into /tmp at runtime,
 * so reads work but writes reset whenever the serverless instance restarts.
 */

const isVercel = process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
const node = process.execPath;
const prismaCli = path.join("node_modules", "prisma", "build", "index.js");
const tsxCli = path.join("node_modules", "tsx", "dist", "cli.mjs");

const demoSource = path.join("prisma", "demo.db");
const demoBuild = path.join("prisma", "demo-build.db");

function run(command, env = process.env) {
  console.log(`\n$ ${command}`);
  execSync(command, { stdio: "inherit", env });
}

function prisma(args, env = process.env) {
  run(`"${node}" "${prismaCli}" ${args}`, env);
}

function sqliteUrl(file) {
  return `file:${path.resolve(file).replace(/\\/g, "/")}`;
}

function removeSqliteFiles(file) {
  for (const suffix of ["", "-journal", "-wal", "-shm"]) {
    rmSync(`${file}${suffix}`, { force: true });
  }
}

/** Neon's pooled host must not be used for schema changes. */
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

function preparePostgres(databaseUrl) {
  const explicitDirectUrl =
    process.env.DIRECT_URL || process.env.POSTGRES_URL_NON_POOLING || "";
  const directUrl = explicitDirectUrl || directUrlFor(databaseUrl);

  process.env.DATABASE_URL = databaseUrl;

  const source = readFileSync("prisma/schema.prisma", "utf8");
  const deploySchema = source.replace(
    /provider\s*=\s*"sqlite"/,
    'provider = "postgresql"'
  );

  if (!deploySchema.includes('provider = "postgresql"')) {
    console.error(
      "[deploy] Could not prepare the PostgreSQL schema from prisma/schema.prisma."
    );
    process.exit(1);
  }

  writeFileSync("prisma/schema.deploy.prisma", deploySchema);
  console.log("[deploy] Using PostgreSQL datasource for Vercel.");

  try {
    prisma("generate --schema prisma/schema.deploy.prisma");

    // DDL should run against a direct connection, not a transaction pooler.
    const pushEnv = { ...process.env, DATABASE_URL: directUrl };
    prisma(
      "db push --schema prisma/schema.deploy.prisma --skip-generate",
      pushEnv
    );

    const seedEnv = {
      ...process.env,
      DATABASE_URL: directUrl,
      SEED_IF_EMPTY: "1",
    };
    run(`"${node}" "${tsxCli}" prisma/seed.ts`, seedEnv);
  } finally {
    rmSync("prisma/schema.deploy.prisma", { force: true });
  }
}

function prepareDemoDatabase() {
  console.log(
    "[deploy] No PostgreSQL DATABASE_URL found — creating a bundled demo database."
  );
  console.log(
    "[deploy] Demo mode: the catalogue works, but data resets when the server restarts."
  );

  removeSqliteFiles(demoSource);
  removeSqliteFiles(demoBuild);

  prisma("generate");

  const demoEnv = { ...process.env, DATABASE_URL: sqliteUrl(demoBuild) };
  prisma("db push --skip-generate", demoEnv);
  run(`"${node}" "${tsxCli}" prisma/seed.ts`, demoEnv);

  copyFileSync(demoBuild, demoSource);
  removeSqliteFiles(demoBuild);
  console.log(`[deploy] Demo database bundled at ${demoSource}`);
}

if (!isVercel) {
  // The demo database is only used on Vercel, but generating it locally keeps
  // outputFileTracingIncludes happy without shipping a committed binary.
  prepareDemoDatabase();
  process.exit(0);
}

// Support a plain DATABASE_URL as well as the variables added by the
// Vercel Postgres / Neon integration.
const databaseUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  "";

if (/^postgres(ql)?:\/\//.test(databaseUrl)) {
  preparePostgres(databaseUrl);
} else {
  prepareDemoDatabase();
}
