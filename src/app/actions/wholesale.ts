"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

  const businessName = String(formData.get("businessName") ?? "").trim();
  const businessAddress = String(formData.get("businessAddress") ?? "").trim();
  const ntn = String(formData.get("ntn") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (!businessName || !businessAddress) {
    return { error: "Please enter your business name and address." };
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
