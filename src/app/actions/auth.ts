"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  createSession,
  destroySession,
  hashPassword,
  verifyDummyPassword,
  verifyPassword,
} from "@/lib/auth";
import {
  RATE_LIMITS,
  cleanupExpiredRateLimits,
  clearRateLimit,
  consumeRateLimit,
  getClientIp,
  rateLimitMessage,
  releaseRateLimitHit,
} from "@/lib/rate-limit";
import { isValidEmail, isValidPhone, normalizeEmail, safeNextPath, validatePassword } from "@/lib/validation";

export type AuthState = { error?: string; success?: string };

const INVALID_CREDENTIALS = "Email or password is incorrect.";

export async function loginAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const email = normalizeEmail(formData.get("email"));
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(formData.get("next"));

  if (!email || !password) {
    return { error: "Please enter your email and password." };
  }
  if (password.length > 200) {
    return { error: INVALID_CREDENTIALS };
  }

  const ip = await getClientIp();
  const emailKey = `login:email:${email}`;
  const ipKey = `login:ip:${ip}`;

  // Reserve an attempt before the slow password check so concurrent requests
  // cannot all slip through while bcrypt is running.
  const ipLimit = await consumeRateLimit(ipKey, RATE_LIMITS.loginIp.limit, RATE_LIMITS.loginIp.windowMs);
  if (!ipLimit.allowed) {
    return { error: rateLimitMessage(ipLimit.retryAfterSeconds) };
  }

  if (!isValidEmail(email)) {
    return { error: INVALID_CREDENTIALS };
  }

  const emailLimit = await consumeRateLimit(emailKey, RATE_LIMITS.loginEmail.limit, RATE_LIMITS.loginEmail.windowMs);
  if (!emailLimit.allowed) {
    await releaseRateLimitHit(ipKey);
    return { error: rateLimitMessage(emailLimit.retryAfterSeconds) };
  }

  void cleanupExpiredRateLimits();

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Burn similar CPU time so unknown emails cannot be distinguished by timing.
    await verifyDummyPassword(password);
    return { error: INVALID_CREDENTIALS };
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return { error: INVALID_CREDENTIALS };
  }

  // Successful sign-in should not eat into the failure quota.
  await clearRateLimit(emailKey);
  await releaseRateLimitHit(ipKey);
  await createSession(user.id);
  revalidatePath("/", "layout");
  redirect(next ?? (user.role === "ADMIN" ? "/admin" : "/account"));
}

export async function registerAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = normalizeEmail(formData.get("email"));
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(formData.get("next"));

  const ip = await getClientIp();
  const limit = await consumeRateLimit(`register:ip:${ip}`, RATE_LIMITS.registerIp.limit, RATE_LIMITS.registerIp.windowMs);
  if (!limit.allowed) {
    return { error: rateLimitMessage(limit.retryAfterSeconds) };
  }

  if (!name || !email || !password) {
    return { error: "Please fill in your name, email and password." };
  }
  if (name.length < 2 || name.length > 80) {
    return { error: "Please enter a valid full name (2-80 characters)." };
  }
  if (!isValidEmail(email)) {
    return { error: "Please enter a valid email address." };
  }
  if (phone && !isValidPhone(phone)) {
    return { error: "Please enter a valid phone number." };
  }
  const passwordError = validatePassword(password);
  if (passwordError) {
    return { error: passwordError };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with this email already exists. Try logging in." };
  }

  let user;
  try {
    user = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        passwordHash: await hashPassword(password),
      },
    });
  } catch {
    return { error: "An account with this email already exists. Try logging in." };
  }

  await createSession(user.id);
  revalidatePath("/", "layout");
  redirect(next ?? "/account");
}

export async function logoutAction() {
  await destroySession();
  revalidatePath("/", "layout");
  redirect("/");
}
