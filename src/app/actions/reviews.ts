"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { RATE_LIMITS, consumeRateLimit, getClientIp, rateLimitMessage } from "@/lib/rate-limit";

export type ReviewState = { error?: string; success?: string };

export async function addReviewAction(
  _previous: ReviewState,
  formData: FormData
): Promise<ReviewState> {
  const productId = String(formData.get("productId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const comment = String(formData.get("comment") ?? "").trim();
  const rawRating = Number(formData.get("rating") ?? 5);
  const rating = Number.isFinite(rawRating) ? Math.min(5, Math.max(1, Math.trunc(rawRating))) : 0;

  if (!productId || productId.length > 64) {
    return { error: "Something went wrong. Please refresh and try again." };
  }
  if (name.length < 2 || name.length > 60) {
    return { error: "Please add your name (2-60 characters) and a short comment." };
  }
  if (comment.length < 4 || comment.length > 1000) {
    return { error: "Please write a comment between 4 and 1000 characters." };
  }
  if (rating < 1 || rating > 5) {
    return { error: "Please choose a rating between 1 and 5." };
  }

  const ip = await getClientIp();
  const limit = await consumeRateLimit(`review:ip:${ip}`, RATE_LIMITS.reviewIp.limit, RATE_LIMITS.reviewIp.windowMs);
  if (!limit.allowed) {
    return { error: rateLimitMessage(limit.retryAfterSeconds) };
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, slug: true, isActive: true },
  });
  if (!product || !product.isActive) {
    return { error: "This product is no longer available." };
  }

  await prisma.review.create({
    data: { productId, name, rating, comment, isApproved: true },
  });

  revalidatePath(`/product/${product.slug}`);
  return { success: "Thanks! Your review has been posted." };
}
