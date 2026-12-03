import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

const COOKIE_NAME = "bulkly_session";
const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "bulkly-dev-secret-do-not-use-in-production"
);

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
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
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
  store.delete(COOKIE_NAME);
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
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
