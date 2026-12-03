"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type ReviewState = { error?: string; success?: string };

export async function addReviewAction(
  _previous: ReviewState,
  formData: FormData
): Promise<ReviewState> {
  const productId = String(formData.get("productId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const comment = String(formData.get("comment") ?? "").trim();
  const rating = Math.min(5, Math.max(1, Math.floor(Number(formData.get("rating") ?? 5))));

  if (!productId || !slug) {
    return { error: "Something went wrong. Please refresh and try again." };
  }
  if (name.length < 2 || comment.length < 4) {
    return { error: "Please add your name and a short comment." };
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return { error: "This product is no longer available." };
  }

  await prisma.review.create({
    data: { productId, name, rating, comment, isApproved: true },
  });

  revalidatePath(`/product/${slug}`);
  return { success: "Thanks! Your review has been posted." };
}
