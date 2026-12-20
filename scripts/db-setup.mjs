import { execSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";

/**
 * Prepares Prisma for the current environment.
 *
 * - Local development/build: keeps the SQLite schema and builds a bundled
 *   catalogue database (no demo user accounts).
 * - Vercel with PostgreSQL: rewrites the datasource to PostgreSQL, pushes the
 *   schema, and seeds the catalogue only when the database is empty.
 * - Vercel without PostgreSQL: falls back to the bundled SQLite catalogue in
 *   non-persistent demo mode (kept for previews / client demos).
 *
 * A strong AUTH_SECRET is used when configured. Otherwise a random per-build
 * secret is generated and bundled with the server functions so production
 * never falls back to a known, hardcoded signing key.
 */

if (existsSync(".env")) {
  try {
    process.loadEnvFile(".env");
  } catch {
    // Ignore malformed .env and continue with process env.
  }
}

const isVercel = process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
const node = process.execPath;
const prismaCli = path.join("node_modules", "prisma", "build", "index.js");
const tsxCli = path.join("node_modules", "tsx", "dist", "cli.mjs");

const demoSource = path.join("prisma", "demo.db");
const demoBuild = path.join("prisma", "demo-build.db");
const authSecretFile = path.join("prisma", "auth-secret.txt");
const INSECURE_SECRETS = new Set(["bulkly-dev-only-secret-do-not-use-in-production"]);

function isStrongSecret(value) {
  return (
    typeof value === "string" &&
    value.length >= 32 &&
    !/change-me/i.test(value) &&
    !INSECURE_SECRETS.has(value)
  );
}

function ensureBundledAuthSecret() {
  if (isStrongSecret(process.env.AUTH_SECRET)) {
    rmSync(authSecretFile, { force: true });
    return;
  }

  if (process.env.AUTH_SECRET) {
    console.warn(
      "[deploy] AUTH_SECRET is weak or a placeholder — generating a per-deployment secret instead."
    );
  } else {
    console.warn(
      "[deploy] AUTH_SECRET is not set — generating a random per-deployment session secret. Set AUTH_SECRET in production so sessions stay valid across deployments."
    );
  }

  writeFileSync(authSecretFile, randomBytes(48).toString("hex"), {
    encoding: "utf8",
    mode: 0o600,
  });
  console.log(`[deploy] Bundled a generated session secret at ${authSecretFile}`);
}

ensureBundledAuthSecret();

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
    "[deploy] No PostgreSQL DATABASE_URL found — creating a bundled catalogue database."
  );
  console.log(
    "[deploy] Local/demo mode only: writes are not persistent on Vercel."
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
const isProductionDeployment =
  process.env.VERCEL_ENV === "production" ||
  (process.env.VERCEL === "1" && process.env.NODE_ENV === "production");

if (isProductionDeployment && !/^postgres(ql)?:\/\//.test(databaseUrl)) {
  console.warn(
    "[deploy] WARNING: no PostgreSQL database is configured. Building the bundled SQLite catalogue in non-persistent demo mode. Connect PostgreSQL and set AUTH_SECRET for real production data."
  );
}

if (/^postgres(ql)?:\/\//.test(databaseUrl)) {
  if (isProductionDeployment && !isStrongSecret(process.env.AUTH_SECRET)) {
    console.warn(
      "[deploy] WARNING: AUTH_SECRET is not set to a strong value; using the generated per-deployment secret. Set AUTH_SECRET in Vercel to keep sessions valid across deployments."
    );
  }
  preparePostgres(databaseUrl);
} else {
  prepareDemoDatabase();
}
