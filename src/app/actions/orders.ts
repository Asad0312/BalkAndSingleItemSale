"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser, hasWholesaleRate } from "@/lib/auth";
import { effectiveUnitPrice } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { newOrderNo } from "@/lib/utils";

export type PlaceOrderItem = { variantId: string; qty: number };

export type PlaceOrderInput = {
  customerName: string;
  phone: string;
  email?: string;
  branchId: string;
  note?: string;
  items: PlaceOrderItem[];
};

export type PlaceOrderResult =
  | { ok: true; orderNo: string }
  | { ok: false; error: string };

export async function placeOrderAction(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  try {
    const customerName = String(input.customerName ?? "").trim();
    const phone = String(input.phone ?? "").trim();
    const email = String(input.email ?? "").trim();
    const note = String(input.note ?? "").trim();

    if (customerName.length < 2) {
      return { ok: false, error: "Please enter your full name." };
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) {
      return { ok: false, error: "Please enter a valid phone number." };
    }
    if (!Array.isArray(input.items) || input.items.length === 0) {
      return { ok: false, error: "Your cart is empty." };
    }

    const branch = await prisma.branch.findFirst({
      where: { id: input.branchId, isActive: true },
    });
    if (!branch) {
      return { ok: false, error: "Please choose an active pickup branch." };
    }

    const merged = new Map<string, number>();
    for (const item of input.items) {
      const qty = Math.floor(Number(item.qty));
      if (!item.variantId || !Number.isFinite(qty) || qty < 1) continue;
      merged.set(item.variantId, (merged.get(item.variantId) ?? 0) + qty);
    }
    if (merged.size === 0) {
      return { ok: false, error: "Your cart is empty." };
    }

    const variants = await prisma.variant.findMany({
      where: { id: { in: [...merged.keys()] } },
      include: { product: true },
    });
    const variantMap = new Map(variants.map((variant) => [variant.id, variant]));

    const user = await getCurrentUser();
    if (!user) {
      return { ok: false, error: "Please log in or create an account to place an order." };
    }
    const wholesaleAccount = hasWholesaleRate(user);

    let subtotal = 0;
    const orderItems: {
      productId: string;
      variantId: string;
      name: string;
      variantLabel: string;
      qty: number;
      unitPrice: number;
      lineTotal: number;
      priceType: string;
    }[] = [];

    for (const [variantId, qty] of merged) {
      const variant = variantMap.get(variantId);
      if (!variant || !variant.product.isActive) {
        return { ok: false, error: "One of the items is no longer available. Please refresh your cart." };
      }
      if (qty > variant.stock) {
        return {
          ok: false,
          error: `${variant.product.name} (${variant.label}) has only ${variant.stock} in stock.`,
        };
      }

      const price = effectiveUnitPrice(variant, qty, wholesaleAccount);
      const lineTotal = price.unitPrice * qty;
      subtotal += lineTotal;

      orderItems.push({
        productId: variant.productId,
        variantId: variant.id,
        name: variant.product.name,
        variantLabel: variant.label,
        qty,
        unitPrice: price.unitPrice,
        lineTotal,
        priceType: price.priceType,
      });
    }

    const orderNo = newOrderNo();

    const order = await prisma.$transaction(async (tx) => {
      for (const item of orderItems) {
        const updated = await tx.variant.updateMany({
          where: { id: item.variantId, stock: { gte: item.qty } },
          data: { stock: { decrement: item.qty } },
        });
        if (updated.count === 0) {
          throw new Error(`Out of stock: ${item.name} (${item.variantLabel})`);
        }
      }

      return tx.order.create({
        data: {
          orderNo,
          userId: user?.id ?? null,
          customerName,
          phone,
          email: email || null,
          pickupBranch: `${branch.name}, ${branch.address}`,
          note: note || null,
          subtotal,
          total: subtotal,
          items: { create: orderItems },
        },
      });
    });

    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/account");
    revalidatePath("/shop");

    return { ok: true, orderNo: order.orderNo };
  } catch (error) {
    console.error("placeOrderAction failed", error);
    return {
      ok: false,
      error:
        error instanceof Error && error.message.startsWith("Out of stock")
          ? error.message
          : "We could not place your order right now. Please try again.",
    };
  }
}
