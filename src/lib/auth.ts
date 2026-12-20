import { cache } from "react";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

const COOKIE_NAME = "bulkly_session";
const JWT_ISSUER = "bulkly";
const JWT_AUDIENCE = "bulkly-web";
const DEV_SECRET = "bulkly-dev-only-secret-do-not-use-in-production";
const BUNDLED_SECRET_FILE = path.join(process.cwd(), "prisma", "auth-secret.txt");

function isStrongSecret(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length >= 32 &&
    !/change-me/i.test(value) &&
    value !== DEV_SECRET
  );
}

function readBundledSecret() {
  try {
    if (!existsSync(BUNDLED_SECRET_FILE)) return null;
    const value = readFileSync(BUNDLED_SECRET_FILE, "utf8").trim();
    return isStrongSecret(value) ? value : null;
  } catch {
    return null;
  }
}

function resolveAuthSecret() {
  if (isStrongSecret(process.env.AUTH_SECRET)) {
    return new TextEncoder().encode(process.env.AUTH_SECRET);
  }
  if (process.env.NODE_ENV === "production") {
    const bundled = readBundledSecret();
    if (bundled) return new TextEncoder().encode(bundled);
    throw new Error(
      "AUTH_SECRET must be set to a strong random string of at least 32 characters."
    );
  }
  const bundled = readBundledSecret();
  if (bundled) return new TextEncoder().encode(bundled);
  return new TextEncoder().encode(DEV_SECRET);
}

const secret = resolveAuthSecret();

/** Fixed hash used to keep failed-login timing consistent for unknown emails. */
export const DUMMY_PASSWORD_HASH =
  "$2b$12$0.tT96/nBa75L7sYvUo3Ye5uJSy3sAHUIYYVSvITrJLWsO7kLcDBy";

export async function verifyDummyPassword(password: string) {
  return bcrypt.compare(password, DUMMY_PASSWORD_HASH);
}

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  wholesaleStatus: string;
  businessName: string | null;
  businessAddress: string | null;
  ntn: string | null;
  createdAt: Date;
};

export async function hashPassword(password: string) {
  // bcrypt cost 12: strong cost while staying responsive on serverless.
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    const uid = payload.uid;
    if (typeof uid !== "string") return null;

    const user = await prisma.user.findUnique({
      where: { id: uid },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        wholesaleStatus: true,
        businessName: true,
        businessAddress: true,
        ntn: true,
        createdAt: true,
      },
    });
    return user;
  } catch {
    return null;
  }
});

export function hasWholesaleRate(user: { wholesaleStatus: string } | null | undefined) {
  return user?.wholesaleStatus === "APPROVED";
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/account");
  return user;
}
