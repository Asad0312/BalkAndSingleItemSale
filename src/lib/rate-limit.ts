import { headers } from "next/headers";
import { prisma } from "./prisma";

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

/**
 * Resolve the caller IP from proxy headers. On Vercel these headers are
 * populated by the platform; locally they are absent and we fall back to a
 * shared "local" bucket.
 */
export async function getClientIp() {
  try {
    const store = await headers();
    const forwarded = store.get("x-forwarded-for");
    if (forwarded) {
      // Proxies append the address they saw, so the right-most entry is the
      // one added by the trusted proxy closest to us. Using the first entry
      // would let clients spoof their IP by sending their own header.
      const parts = forwarded
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);
      const last = parts[parts.length - 1];
      if (last) return last.slice(0, 64);
    }
    const real = store.get("x-real-ip");
    if (real) return real.trim().slice(0, 64);
  } catch {
    // headers() is unavailable outside a request scope.
  }
  return "local";
}

/**
 * Check whether a key is currently blocked. Does not increment.
 * `key` should already include a namespace, e.g. `login:email:foo@bar.com`.
 */
export async function checkRateLimit(key: string, limit: number): Promise<RateLimitResult> {
  const now = new Date();
  const record = await prisma.rateLimit.findUnique({ where: { key } });
  if (!record || record.resetAt <= now || record.count < limit) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const retryAfterSeconds = Math.max(1, Math.ceil((record.resetAt.getTime() - now.getTime()) / 1000));
  return { allowed: false, retryAfterSeconds };
}

/**
 * Record one hit inside a fixed window. Creates a new window when missing or
 * expired. Returns the updated count (or `limit` exceeded).
 */
export async function recordRateLimitHit(key: string, windowMs: number): Promise<number> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.rateLimit.findUnique({ where: { key } });
    if (!existing || existing.resetAt <= now) {
      const record = await tx.rateLimit.upsert({
        where: { key },
        create: { key, count: 1, resetAt },
        update: { count: 1, resetAt },
      });
      return record.count;
    }
    const updated = await tx.rateLimit.update({
      where: { key },
      data: { count: { increment: 1 } },
    });
    return updated.count;
  });
}

/** Increment and immediately return whether the caller is still within limit. */
export async function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.rateLimit.findUnique({ where: { key } });
    if (!existing || existing.resetAt <= now) {
      await tx.rateLimit.upsert({
        where: { key },
        create: { key, count: 1, resetAt },
        update: { count: 1, resetAt },
      });
      return { allowed: limit >= 1, retryAfterSeconds: 0 };
    }
    if (existing.count >= limit) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt.getTime() - now.getTime()) / 1000)),
      };
    }
    const updated = await tx.rateLimit.update({
      where: { key },
      data: { count: { increment: 1 } },
    });
    return {
      allowed: updated.count <= limit,
      retryAfterSeconds: updated.count <= limit ? 0 : Math.max(1, Math.ceil((updated.resetAt.getTime() - now.getTime()) / 1000)),
    };
  });
}

export async function clearRateLimit(...keys: string[]) {
  if (keys.length === 0) return;
  await prisma.rateLimit.deleteMany({ where: { key: { in: keys } } }).catch(() => undefined);
}

/**
 * Give back one reserved attempt (for example after a successful login) so
 * legitimate sign-ins do not consume the failure quota. Never goes below 0.
 */
export async function releaseRateLimitHit(key: string) {
  try {
    const now = new Date();
    await prisma.$transaction(async (tx) => {
      const existing = await tx.rateLimit.findUnique({ where: { key } });
      if (!existing || existing.resetAt <= now) return;
      if (existing.count <= 1) {
        await tx.rateLimit.deleteMany({ where: { key } });
      } else {
        await tx.rateLimit.update({
          where: { key },
          data: { count: { decrement: 1 } },
        });
      }
    });
  } catch {
    // Best-effort; a failed refund must not block a valid login.
  }
}

/** Best-effort cleanup of expired buckets. Safe to call fire-and-forget. */
export async function cleanupExpiredRateLimits() {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  await prisma.rateLimit.deleteMany({ where: { resetAt: { lt: cutoff } } }).catch(() => undefined);
}

export function rateLimitMessage(retryAfterSeconds: number) {
  if (retryAfterSeconds <= 60) return "Too many attempts. Please wait a minute and try again.";
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return `Too many attempts. Please try again in ${minutes} minutes.`;
}

export const RATE_LIMITS = {
  loginEmail: { limit: 5, windowMs: 15 * 60 * 1000 },
  loginIp: { limit: 20, windowMs: 15 * 60 * 1000 },
  registerIp: { limit: 10, windowMs: 60 * 60 * 1000 },
  reviewIp: { limit: 5, windowMs: 10 * 60 * 1000 },
  wholesaleIp: { limit: 10, windowMs: 60 * 60 * 1000 },
  orderIp: { limit: 20, windowMs: 10 * 60 * 1000 },
} as const;
