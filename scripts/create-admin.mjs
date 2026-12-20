/**
 * Safely create or promote an admin account from environment variables:
 *   ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME (optional), ADMIN_PHONE (optional)
 *
 * Usage: npm run admin:create
 */
import { createRequire } from "node:module";
import { existsSync } from "node:fs";

if (existsSync(".env")) {
  try {
    process.loadEnvFile(".env");
  } catch {
    // Ignore malformed .env and continue with process env.
  }
}

const require = createRequire(import.meta.url);
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("../src/generated/prisma");
const prisma = new PrismaClient();

const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? "";
const name = (process.env.ADMIN_NAME ?? "").trim().slice(0, 80) || "Store Admin";
const phone = (process.env.ADMIN_PHONE ?? "").trim().slice(0, 30) || null;

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
  console.error("Set ADMIN_EMAIL to a valid email address.");
  process.exit(1);
}
if (
  password.length < 8 ||
  new TextEncoder().encode(password).length > 72 ||
  !/[A-Za-z]/.test(password) ||
  !/[0-9]/.test(password)
) {
  console.error("Set ADMIN_PASSWORD to at least 8 characters including a letter and a number.");
  process.exit(1);
}

try {
  const passwordHash = bcrypt.hashSync(password, 12);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { role: "ADMIN", passwordHash },
    });
    console.log(`Updated admin account: ${email}`);
  } else {
    await prisma.user.create({
      data: { name, email, phone, passwordHash, role: "ADMIN" },
    });
    console.log(`Created admin account: ${email}`);
  }
} catch (error) {
  console.error("Could not create admin account:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
