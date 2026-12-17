"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/components/providers/locale-provider";
import { localizedName } from "@/lib/i18n";
import { formatRs, resolveDiscountBadge, savingsPercent } from "@/lib/pricing";
import { ProductArt } from "@/components/shop/product-art";
import { WishlistButton } from "@/components/shop/wishlist-button";

type CardVariant = {
  id: string;
  label: string;
  retailPrice: number;
  wholesalePrice: number;
  wholesaleMinQty: number;
  stock: number;
};

export type CardProduct = {
  id: string;
  name: string;
  nameUr: string;
  slug: string;
  emoji: string;
  imageUrl: string | null;
  discountBadge: string | null;
  category: { name: string; nameUr: string };
  variants: CardVariant[];
};

export function ProductCard({ product }: { product: CardProduct }) {
  const { locale, t } = useI18n();
  const variants = [...product.variants].sort((a, b) => a.retailPrice - b.retailPrice);
  const primary = variants[0];
  if (!primary) return null;

  const categoryName = localizedName(product.category, locale);
  const discount = savingsPercent(primary);
  const badge = resolveDiscountBadge(product.discountBadge, product.variants);
  const inStock = variants.some((variant) => variant.stock > 0);

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-line bg-paper shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-soft">
      <Link href={`/product/${product.slug}`} className="absolute inset-0 z-10" aria-label={localizedName(product, locale)}>
        <span className="sr-only">{localizedName(product, locale)}</span>
      </Link>

      <div className="relative">
        <ProductArt
          emoji={product.emoji}
          name={product.name}
          imageUrl={product.imageUrl}
          className="aspect-[4/3] w-full"
          emojiClassName="transition duration-500 group-hover:scale-110"
        />
        <div className="absolute left-3 top-3 z-20 flex flex-col gap-1.5">
          {badge && (
            <span className="badge bg-forest text-cream">
              {badge.kind === "custom" ? badge.text : t("savePercent", { percent: badge.percent })}
            </span>
          )}
          {!inStock && <span className="badge bg-rose text-white">{t("outOfStock")}</span>}
        </div>
        <div className="absolute right-3 top-3 z-20">
          <WishlistButton productId={product.id} />
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{categoryName}</p>
          <span className="text-[11px] font-medium text-muted">
            {variants.length} {t("options")}
          </span>
        </div>
        <h3 className="font-display text-lg font-semibold leading-snug text-ink">
          {localizedName(product, locale)}
        </h3>

        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium text-muted">{t("from")}</p>
            <p className="font-display text-xl font-semibold text-ink">{formatRs(primary.retailPrice)}</p>
          </div>
          <span className="rounded-full bg-sand/70 px-2 py-1 text-[10px] font-semibold text-muted">
            {primary.label}
          </span>
        </div>

        {discount > 0 && (
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-leaf-100/70 px-3 py-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wide text-leaf">{t("bulkRate")}</p>
              <p className="truncate text-xs font-semibold text-forest">
                {primary.wholesaleMinQty}+ {t("perPiece")} · {formatRs(primary.wholesalePrice)}
              </p>
            </div>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper text-forest">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
