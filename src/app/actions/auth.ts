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
  checkRateLimit,
  cleanupExpiredRateLimits,
  clearRateLimit,
  consumeRateLimit,
  getClientIp,
  rateLimitMessage,
  recordRateLimitHit,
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

  const [emailCheck, ipCheck] = await Promise.all([
    email ? checkRateLimit(emailKey, RATE_LIMITS.loginEmail.limit) : Promise.resolve({ allowed: true, retryAfterSeconds: 0 }),
    checkRateLimit(ipKey, RATE_LIMITS.loginIp.limit),
  ]);
  if (!emailCheck.allowed || !ipCheck.allowed) {
    return {
      error: rateLimitMessage(Math.max(emailCheck.retryAfterSeconds, ipCheck.retryAfterSeconds)),
    };
  }

  if (!isValidEmail(email)) {
    await recordRateLimitHit(ipKey, RATE_LIMITS.loginIp.windowMs);
    return { error: INVALID_CREDENTIALS };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Burn similar CPU time so unknown emails cannot be distinguished by timing.
    await verifyDummyPassword(password);
    await recordRateLimitHit(emailKey, RATE_LIMITS.loginEmail.windowMs);
    await recordRateLimitHit(ipKey, RATE_LIMITS.loginIp.windowMs);
    return { error: INVALID_CREDENTIALS };
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    await recordRateLimitHit(emailKey, RATE_LIMITS.loginEmail.windowMs);
    await recordRateLimitHit(ipKey, RATE_LIMITS.loginIp.windowMs);
    return { error: INVALID_CREDENTIALS };
  }

  await clearRateLimit(emailKey);
  void cleanupExpiredRateLimits();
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
