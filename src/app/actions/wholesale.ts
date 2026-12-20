"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { RATE_LIMITS, consumeRateLimit, getClientIp, rateLimitMessage } from "@/lib/rate-limit";
import { isValidPhone } from "@/lib/validation";

export type WholesaleState = { error?: string; success?: string };

export async function applyWholesaleAction(
  _previous: WholesaleState,
  formData: FormData
): Promise<WholesaleState> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Please log in or create an account first." };
  }
  if (user.wholesaleStatus === "APPROVED") {
    return { error: "Your wholesale account is already approved." };
  }

  const ip = await getClientIp();
  const limit = await consumeRateLimit(
    `wholesale:ip:${ip}`,
    RATE_LIMITS.wholesaleIp.limit,
    RATE_LIMITS.wholesaleIp.windowMs
  );
  if (!limit.allowed) {
    return { error: rateLimitMessage(limit.retryAfterSeconds) };
  }

  const businessName = String(formData.get("businessName") ?? "").trim();
  const businessAddress = String(formData.get("businessAddress") ?? "").trim();
  const ntn = String(formData.get("ntn") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (businessName.length < 2 || businessName.length > 120) {
    return { error: "Please enter a valid business name (2-120 characters)." };
  }
  if (businessAddress.length < 5 || businessAddress.length > 300) {
    return { error: "Please enter a valid business address (5-300 characters)." };
  }
  if (ntn && (ntn.length > 30 || !/^[0-9\-A-Za-z]+$/.test(ntn))) {
    return { error: "Please enter a valid NTN (letters, numbers and dashes only)." };
  }
  if (phone && !isValidPhone(phone)) {
    return { error: "Please enter a valid phone number." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      businessName,
      businessAddress,
      ntn: ntn || null,
      phone: phone || user.phone,
      wholesaleStatus: "PENDING",
    },
  });

  revalidatePath("/account");
  revalidatePath("/wholesale");
  revalidatePath("/admin/wholesale");

  return {
    success: "Application sent. We usually review wholesale requests within one working day.",
  };
}
