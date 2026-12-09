"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, MessageCircle, Minus, Plus, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useI18n } from "@/components/providers/locale-provider";
import { effectiveUnitPrice, formatRs, savingsPercent } from "@/lib/pricing";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

type BuyVariant = {
  id: string;
  label: string;
  retailPrice: number;
  wholesalePrice: number;
  wholesaleMinQty: number;
  stock: number;
};

export function BuyBox({
  productId,
  slug,
  name,
  nameUr,
  emoji,
  imageUrl,
  variants,
  isWholesale,
  canBuy,
}: {
  productId: string;
  slug: string;
  name: string;
  nameUr: string;
  emoji: string;
  imageUrl: string | null;
  variants: BuyVariant[];
  isWholesale: boolean;
  canBuy: boolean;
}) {
  const { add } = useCart();
  const { t, locale } = useI18n();
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(variants[0]?.id);
  const [qty, setQty] = useState(1);

  const variant = variants.find((entry) => entry.id === selectedId) ?? variants[0];
  if (!variant) return null;

  const price = effectiveUnitPrice(variant, qty, isWholesale);
  const remaining = Math.max(0, variant.wholesaleMinQty - qty);
  const progress = Math.min(100, Math.round((qty / Math.max(1, variant.wholesaleMinQty)) * 100));
  const discount = savingsPercent(variant);
  const inStock = variant.stock > 0;
  const maxQty = Math.max(1, variant.stock);

  function changeVariant(id: string) {
    setSelectedId(id);
    const next = variants.find((entry) => entry.id === id);
    if (next) setQty((current) => Math.min(Math.max(1, current), Math.max(1, next.stock)));
  }

  function addToCart(goToCart = false) {
    if (!variant || !inStock) return;
    if (!canBuy) {
      const next = encodeURIComponent(`/product/${slug}`);
      router.push(`/login?next=${next}`);
      return;
    }
    add(
      {
        variantId: variant.id,
        productId,
        slug,
        name,
        nameUr,
        emoji,
        imageUrl,
        variantLabel: variant.label,
        retailPrice: variant.retailPrice,
        wholesalePrice: variant.wholesalePrice,
        wholesaleMinQty: variant.wholesaleMinQty,
        stock: variant.stock,
      },
      Math.min(qty, variant.stock)
    );
    if (goToCart) router.push("/cart");
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="label">{t("chooseSize")}</p>
        <div className="flex flex-wrap gap-2">
          {variants.map((entry) => {
            const active = entry.id === variant.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => changeVariant(entry.id)}
                className={cn(
                  "flex min-w-[86px] flex-col items-start rounded-2xl border px-3.5 py-2.5 text-start transition",
                  active
                    ? "border-forest bg-forest text-cream shadow-soft"
                    : "border-line bg-paper text-ink hover:border-leaf/50",
                  entry.stock <= 0 && "opacity-50"
                )}
              >
                <span className="text-xs font-bold">{entry.label}</span>
                <span className={cn("mt-0.5 text-[10px]", active ? "text-cream/60" : "text-muted")}>
                  {formatRs(isWholesale ? entry.wholesalePrice : entry.retailPrice)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl border border-line bg-paper p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{t("bulkPricing")}</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold text-ink">{formatRs(price.unitPrice)}</span>
              <span className="text-xs text-muted">/ {variant.label}</span>
            </div>
            {price.isWholesale && variant.retailPrice > variant.wholesalePrice && (
              <p className="mt-1 text-xs text-muted">
                <span className="line-through">{formatRs(variant.retailPrice)}</span>{" "}
                <span className="font-semibold text-leaf">
                  {t("save")} {discount}%
                </span>
              </p>
            )}
          </div>
          {price.isWholesale ? (
            <span className="badge bg-leaf-100 text-forest">
              <Check className="h-3 w-3" /> {t("wholesale")}
            </span>
          ) : (
            discount > 0 && <span className="badge bg-saffron-100 text-forest">{t("savePercent", { percent: discount })}</span>
          )}
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-muted">
              {price.isWholesale ? t("wholesaleApplied") : t("bulkPricingHint", { qty: variant.wholesaleMinQty })}
            </p>
            <span className={cn("text-[11px] font-bold", price.isWholesale ? "text-leaf" : "text-forest")}>
              {price.isWholesale ? `${formatRs(variant.wholesalePrice)} / ${variant.label}` : `${qty}/${variant.wholesaleMinQty}`}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand">
            <div
              className={cn("h-full rounded-full transition-all", price.isWholesale ? "bg-leaf" : "bg-saffron")}
              style={{ width: `${price.isWholesale ? 100 : progress}%` }}
            />
          </div>
          {!price.isWholesale && (
            <p className="mt-2 text-[11px] text-muted">
              {t("bulkRate")}: <span className="font-bold text-forest">{formatRs(variant.wholesalePrice)}</span> ·{" "}
              {t("minQty", { qty: variant.wholesaleMinQty })}
            </p>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center justify-between rounded-full border border-line bg-cream px-2 py-1.5 sm:w-fit">
            <button
              type="button"
              onClick={() => setQty((value) => Math.max(1, value - 1))}
              className="grid h-8 w-8 place-items-center rounded-full text-ink transition hover:bg-paper disabled:opacity-40"
              disabled={qty <= 1}
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-10 text-center text-sm font-bold">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((value) => Math.min(maxQty, value + 1))}
              className="grid h-8 w-8 place-items-center rounded-full text-ink transition hover:bg-paper disabled:opacity-40"
              disabled={qty >= maxQty || !inStock}
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-2 sm:flex-row">
            <button type="button" onClick={() => addToCart(false)} disabled={!inStock} className="btn-primary flex-1">
              {!inStock ? t("outOfStock") : canBuy ? t("addToCart") : t("loginToOrder")}
            </button>
            <button type="button" onClick={() => addToCart(true)} disabled={!inStock} className="btn-saffron flex-1">
              {canBuy ? t("buyNow") : t("loginToOrder")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        </div>

        {!canBuy && (
          <p className="mt-4 rounded-2xl border border-saffron/30 bg-saffron-100/60 px-4 py-3 text-xs font-medium text-forest">
            {t("loginToOrderHint")}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-leaf" /> {t("pickupAvailable")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-leaf" /> {t("trustPaymentTitle")}
          </span>
          <span>
            {t("orderTotal")}: <span className="font-bold text-ink">{formatRs(price.unitPrice * qty)}</span>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-leaf-100/60 px-4 py-3">
        <p className="text-xs text-forest">
          <span className="font-bold">{variant.stock > 0 ? `${variant.stock} ${t("inStock").toLowerCase()}` : t("outOfStock")}</span>
          {remaining > 0 && !isWholesale && (
            <span className="text-forest/70"> · {remaining} {t("items")} {locale === "ur" ? "مزید" : "more"} → {t("wholesale")}</span>
          )}
        </p>
        <a
          href={whatsappLink(`Salam! I want to ask about ${name} (${variant.label}) at Bulkly.`)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-forest underline-offset-4 hover:underline"
        >
          <MessageCircle className="h-3.5 w-3.5" /> {t("whatsappInquiry")}
        </a>
      </div>
    </div>
  );
}
