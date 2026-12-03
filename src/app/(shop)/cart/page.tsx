"use client";

import Link from "next/link";
import { ArrowRight, Check, Minus, Plus, ShoppingBag, Sparkles, Trash2, Truck } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useI18n } from "@/components/providers/locale-provider";
import { ProductArt } from "@/components/shop/product-art";
import { localizedName } from "@/lib/i18n";
import { formatRs } from "@/lib/pricing";

export default function CartPage() {
  const { items, ready, count, priceFor, subtotal, savings, total, setQty, remove, clear, hasWholesaleAccount } = useCart();
  const { t, locale } = useI18n();

  if (!ready) {
    return (
      <div className="container-x py-16">
        <div className="h-64 animate-pulse rounded-3xl bg-sand/60" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-x py-16">
        <div className="mx-auto max-w-lg rounded-[2rem] border border-dashed border-line bg-paper/70 p-10 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sand text-forest">
            <ShoppingBag className="h-7 w-7" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold text-ink">{t("cartEmpty")}</h1>
          <p className="mt-2 text-sm text-muted">{t("cartEmptyText")}</p>
          <Link href="/shop" className="btn-primary mt-6">
            {t("continueShopping")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x py-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">{t("cartTitle")}</h1>
          <p className="mt-1 text-sm text-muted">
            {count} {t("items")} · {hasWholesaleAccount ? t("wholesaleHint") : t("cartPickupText")}
          </p>
        </div>
        <button type="button" onClick={clear} className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose hover:underline">
          <Trash2 className="h-3.5 w-3.5" /> {t("clearCart")}
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_0.7fr]">
        <div className="space-y-3">
          {items.map((item) => {
            const price = priceFor(item);
            const remaining = Math.max(0, item.wholesaleMinQty - item.qty);
            return (
              <div key={item.variantId} className="flex gap-3 rounded-3xl border border-line bg-paper p-3 sm:gap-4 sm:p-4">
                <Link href={`/product/${item.slug}`} className="shrink-0">
                  <ProductArt
                    emoji={item.emoji}
                    name={item.name}
                    imageUrl={item.imageUrl}
                    className="h-24 w-24 rounded-2xl sm:h-28 sm:w-28"
                    emojiClassName="text-4xl"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link href={`/product/${item.slug}`} className="line-clamp-1 font-display text-sm font-bold text-ink hover:text-forest sm:text-base">
                          {localizedName(item, locale)}
                        </Link>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {item.variantLabel} · {formatRs(price.unitPrice)} {t("each")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(item.variantId)}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-rose-100 hover:text-rose"
                        aria-label={t("remove")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {price.isWholesale ? (
                        <span className="badge bg-leaf-100 text-forest">
                          <Check className="h-3 w-3" /> {t("cartWholesaleApplied")}
                        </span>
                      ) : (
                        remaining > 0 && (
                          <span className="badge bg-saffron-100 text-forest">
                            {t("cartWholesaleHint", { qty: remaining })}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center rounded-full border border-line bg-cream px-1.5 py-1">
                      <button
                        type="button"
                        onClick={() => setQty(item.variantId, item.qty - 1)}
                        className="grid h-7 w-7 place-items-center rounded-full hover:bg-paper"
                        aria-label={t("minus")}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-xs font-bold">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty(item.variantId, item.qty + 1)}
                        disabled={item.qty >= item.stock}
                        className="grid h-7 w-7 place-items-center rounded-full hover:bg-paper disabled:opacity-40"
                        aria-label={t("plus")}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-end">
                      <p className="font-display text-base font-bold text-ink">{formatRs(price.unitPrice * item.qty)}</p>
                      {price.isWholesale && (
                        <p className="text-[10px] text-muted line-through">{formatRs(item.retailPrice * item.qty)}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-paper/60 px-4 py-3 text-xs text-muted">
            <span className="inline-flex items-center gap-2">
              <Truck className="h-4 w-4 text-leaf" /> {t("cartPickupText")}
            </span>
            <Link href="/shop" className="font-bold text-forest hover:underline">
              {t("continueShopping")}
            </Link>
          </div>
        </div>

        <aside>
          <div className="sticky top-36 space-y-3">
            <div className="rounded-3xl border border-line bg-paper p-5">
              <h2 className="font-display text-lg font-bold text-ink">{t("orderSummary")}</h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">{t("subtotal")}</dt>
                  <dd className="font-semibold text-ink">{formatRs(subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">{t("cartPickup")}</dt>
                  <dd className="font-semibold text-leaf">{t("free")}</dd>
                </div>
                {savings > 0 && (
                  <div className="flex items-center justify-between rounded-xl bg-leaf-100/70 px-3 py-2">
                    <dt className="text-xs font-semibold text-forest">{t("save")}</dt>
                    <dd className="text-sm font-bold text-forest">− {formatRs(savings)}</dd>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-line pt-3">
                  <dt className="font-bold text-ink">{t("total")}</dt>
                  <dd className="font-display text-xl font-bold text-ink">{formatRs(total)}</dd>
                </div>
              </dl>

              <Link href="/checkout" className="btn-primary mt-5 w-full">
                {t("cartCheckoutLabel")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>

              <p className="mt-3 text-center text-[10px] leading-relaxed text-muted">
                {t("payAtPickup")} · {t("cartPickupText")}
              </p>
            </div>

            <div className="rounded-3xl bg-forest p-5 text-cream">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-saffron">
                <Sparkles className="h-3 w-3" /> {t("wholesale")}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-cream/70">
                {hasWholesaleAccount ? t("applicationApprovedText") : t("bulkCtaText")}
              </p>
              {!hasWholesaleAccount && (
                <Link href="/wholesale" className="mt-3 inline-flex items-center gap-1 rounded-full bg-saffron px-3 py-2 text-[11px] font-bold text-forest">
                  {t("bulkCtaApply")}
                </Link>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
