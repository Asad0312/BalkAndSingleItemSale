"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser, hasWholesaleRate } from "@/lib/auth";
import { effectiveUnitPrice } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { newOrderNo } from "@/lib/utils";
import { HOME_DELIVERY_LABEL } from "@/lib/site";
import { RATE_LIMITS, consumeRateLimit, getClientIp, rateLimitMessage } from "@/lib/rate-limit";
import { isValidEmail, isValidPhone } from "@/lib/validation";

export type PlaceOrderItem = { variantId: string; qty: number };

export type PlaceOrderInput = {
  customerName: string;
  phone: string;
  address: string;
  city: string;
  email?: string;
  branchId: string;
  fulfillment: "DELIVERY" | "PICKUP";
  paymentMethod: "CASH" | "EASYPAISA" | "JAZZCASH";
  paymentReference?: string;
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
    const address = String(input.address ?? "").trim();
    const city = String(input.city ?? "").trim();
    const email = String(input.email ?? "").trim().toLowerCase();
    const note = String(input.note ?? "").trim();
    const paymentMethod = ["CASH", "EASYPAISA", "JAZZCASH"].includes(input.paymentMethod) ? input.paymentMethod : null;
    const paymentReference = paymentMethod && paymentMethod !== "CASH" ? String(input.paymentReference ?? "").trim() : "";
    const fulfillment = input.fulfillment === "PICKUP" ? "PICKUP" : "DELIVERY";

    if (!paymentMethod) {
      return { ok: false, error: "Please choose a valid payment method." };
    }
    if (customerName.length < 2 || customerName.length > 80) {
      return { ok: false, error: "Please enter your full name (2-80 characters)." };
    }
    if (!isValidPhone(phone, { required: true })) {
      return { ok: false, error: "Please enter a valid phone number." };
    }
    if (address.length > 300 || city.length > 80 || note.length > 500 || paymentReference.length > 60) {
      return { ok: false, error: "One of the fields is too long. Please shorten it and try again." };
    }
    if (email && !isValidEmail(email)) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (fulfillment === "DELIVERY" && (address.length < 5 || city.length < 2)) {
      return { ok: false, error: "Please enter your complete delivery address and city." };
    }
    if (!Array.isArray(input.items) || input.items.length === 0) {
      return { ok: false, error: "Your cart is empty." };
    }
    if (input.items.length > 50) {
      return { ok: false, error: "Too many different items in one order." };
    }
    if (paymentMethod !== "CASH" && paymentReference.length < 4) {
      return { ok: false, error: "Please enter the mobile payment transaction ID." };
    }

    const ip = await getClientIp();
    const limit = await consumeRateLimit(`order:ip:${ip}`, RATE_LIMITS.orderIp.limit, RATE_LIMITS.orderIp.windowMs);
    if (!limit.allowed) {
      return { ok: false, error: rateLimitMessage(limit.retryAfterSeconds) };
    }

    const branch = fulfillment === "PICKUP" ? await prisma.branch.findFirst({
      where: { id: input.branchId, isActive: true },
    }) : null;
    if (fulfillment === "PICKUP" && !branch) {
      return { ok: false, error: "Please choose an active pickup branch." };
    }
    if (paymentMethod !== "CASH") {
      const paymentSettings = await prisma.paymentSettings.findUnique({ where: { id: "default" } });
      const available =
        paymentMethod === "EASYPAISA"
          ? Boolean(paymentSettings?.easypaisaEnabled && paymentSettings.easypaisaPhone)
          : Boolean(paymentSettings?.jazzcashEnabled && paymentSettings.jazzcashPhone);
      if (!available) {
        return {
          ok: false,
          error: "This online payment method is currently disabled. Please choose cash on delivery or pay at pickup.",
        };
      }
    }

    const merged = new Map<string, number>();
    for (const item of input.items) {
      const qty = Math.floor(Number(item.qty));
      const variantId = String(item.variantId ?? "").trim();
      if (!variantId || variantId.length > 64 || !Number.isFinite(qty) || qty < 1 || qty > 1000) continue;
      const nextQty = (merged.get(variantId) ?? 0) + qty;
      if (nextQty > 1000) {
        return { ok: false, error: "Maximum quantity per item is 1000." };
      }
      merged.set(variantId, nextQty);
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
          address: fulfillment === "PICKUP" ? "" : address,
          city: fulfillment === "PICKUP" ? "" : city,
          paymentMethod,
          paymentReference: paymentReference || null,
          pickupBranch: branch ? `${branch.name}, ${branch.address}` : HOME_DELIVERY_LABEL,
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
