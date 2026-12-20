import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  CreditCard,
  Home,
  MessageCircle,
  Package,
  ShieldCheck,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { BuyBox } from "@/components/shop/buy-box";
import { ProductArt } from "@/components/shop/product-art";
import { ProductCard } from "@/components/shop/product-card";
import { ReviewForm } from "@/components/shop/review-form";
import { getCurrentUser, hasWholesaleRate } from "@/lib/auth";
import { localizedName, t as translate, type DictKey } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { formatDate } from "@/lib/utils";
import { formatRs, resolveDiscountBadge } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product || !product.isActive) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const [locale, user, product] = await Promise.all([
    getLocale(),
    getCurrentUser(),
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        variants: { orderBy: { sortOrder: "asc" } },
        reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" } },
      },
    }),
  ]);

  if (!product || !product.isActive) notFound();

  const t = (key: DictKey, vars?: Record<string, string | number>) => translate(locale, key, vars);

  const related = await prisma.product.findMany({
    where: { isActive: true, categoryId: product.categoryId, id: { not: product.id } },
    include: { category: true, variants: { orderBy: { sortOrder: "asc" } } },
    take: 4,
  });

  const isWholesale = hasWholesaleRate(user);
  const discountBadge = resolveDiscountBadge(product.discountBadge, product.variants);
  const totalStock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
  const averageRating = product.reviews.length
    ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length
    : 0;
  const secondaryName = locale === "ur" ? product.name : product.nameUr;

  return (
    <div className="container-x py-8 lg:py-10">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-forest">
          <Home className="h-3.5 w-3.5" /> {t("home")}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
        <Link href="/shop" className="hover:text-forest">{t("breadcrumbShop")}</Link>
        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-forest">
          {localizedName(product.category, locale)}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
        <span className="truncate font-semibold text-ink">{localizedName(product, locale)}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
        <div>
          <div className="relative overflow-hidden rounded-[2rem] border border-line bg-paper p-3 shadow-soft">
            <ProductArt
              emoji={product.emoji}
              name={product.name}
              imageUrl={product.imageUrl}
              className="aspect-square w-full rounded-[1.5rem]"
              emojiClassName="text-[7rem] sm:text-[9rem]"
            />
            <div className="absolute left-5 top-5 flex flex-col gap-2">
              {discountBadge && (
                <span className="badge bg-forest text-cream">
                  {discountBadge.kind === "custom"
                    ? discountBadge.text
                    : t("savePercent", { percent: discountBadge.percent })}
                </span>
              )}
              {isWholesale && <span className="badge bg-saffron text-forest">B2B · {t("wholesale")}</span>}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              { icon: Truck, title: t("trustPickupTitle"), text: t("trustPickupText") },
              { icon: CreditCard, title: t("trustPaymentTitle"), text: t("trustPaymentText") },
              { icon: ShieldCheck, title: t("trustQualityTitle"), text: t("trustQualityText") },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-line bg-paper p-3">
                <item.icon className="h-4 w-4 text-leaf" />
                <p className="mt-2 text-[11px] font-bold leading-tight text-ink">{item.title}</p>
                <p className="mt-0.5 text-[10px] leading-snug text-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="badge bg-sand text-forest transition hover:bg-saffron-100"
            >
              {product.category.emoji} {localizedName(product.category, locale)}
            </Link>
            {totalStock > 0 ? (
              <span className="badge bg-leaf-100 text-forest">{t("inStock")}</span>
            ) : (
              <span className="badge bg-rose-100 text-rose">{t("outOfStock")}</span>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
            {localizedName(product, locale)}
          </h1>
          <p className="mt-1 text-sm text-muted" dir={locale === "ur" ? "ltr" : "rtl"}>
            {secondaryName}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-0.5 text-saffron">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className={cn("h-4 w-4", index < Math.round(averageRating) ? "fill-saffron" : "text-line")}
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-ink">
              {averageRating ? averageRating.toFixed(1) : "—"}
            </span>
            <span className="text-xs text-muted">
              ({product.reviews.length} {t("reviews").toLowerCase()})
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted">{product.description}</p>

          <div className="mt-6">
            <BuyBox
              productId={product.id}
              slug={product.slug}
              name={product.name}
              nameUr={product.nameUr}
              emoji={product.emoji}
              imageUrl={product.imageUrl}
              variants={product.variants}
              isWholesale={isWholesale}
              discountBadge={product.discountBadge}
            />
          </div>

          <a
            href={whatsappLink(`Salam! I have a question about ${product.name} (${product.slug}).`)}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-forest"
          >
            <MessageCircle className="h-3.5 w-3.5" /> {t("whatsappInquiry")}
          </a>
        </div>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="card p-6">
          <h2 className="font-display text-xl font-bold text-ink">{t("description")}</h2>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted">
            <p>{product.description}</p>
            <p dir={locale === "ur" ? "ltr" : "rtl"}>{product.descriptionUr}</p>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-2xl bg-cream px-3 py-2.5 text-xs text-ink">
              <Package className="h-4 w-4 text-leaf" />
              {product.variants.length} {t("sizes")} · {totalStock} {t("inStock").toLowerCase()}
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-cream px-3 py-2.5 text-xs text-ink">
              <Store className="h-4 w-4 text-leaf" />
              {t("pickupAvailable")} — Lahore · Karachi · Islamabad
            </div>
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="border-b border-line p-6">
            <h2 className="font-display text-xl font-bold text-ink">{t("bulkPricing")}</h2>
            <p className="mt-1 text-xs text-muted">{t("wholesaleTiersText")}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-cream text-[10px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 text-start font-bold">{t("sizes")}</th>
                  <th className="px-4 py-3 text-start font-bold">{t("retail")}</th>
                  <th className="px-4 py-3 text-start font-bold">{t("wholesale")}</th>
                  <th className="px-4 py-3 text-start font-bold">{t("minQty", { qty: "" })}</th>
                </tr>
              </thead>
              <tbody>
                {product.variants.map((variant) => (
                  <tr key={variant.id} className="border-t border-line/70">
                    <td className="px-4 py-3 font-semibold text-ink">{variant.label}</td>
                    <td className="px-4 py-3 text-muted">{formatRs(variant.retailPrice)}</td>
                    <td className="px-4 py-3 font-bold text-leaf">{formatRs(variant.wholesalePrice)}</td>
                    <td className="px-4 py-3 text-muted">{variant.wholesaleMinQty}+</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line bg-leaf-100/50 px-4 py-3 text-[11px] text-forest">
            <span>{isWholesale ? t("wholesaleHint") : t("bulkPricingHint", { qty: "—" })}</span>
            <Link href="/wholesale" className="font-bold underline-offset-4 hover:underline">
              {t("learnMore")}
            </Link>
          </div>
        </section>
      </div>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-ink">
            {t("reviews")} <span className="text-sm font-medium text-muted">({product.reviews.length})</span>
          </h2>
          <div className="flex items-center gap-1 text-saffron">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star key={index} className={cn("h-4 w-4", index < Math.round(averageRating) ? "fill-saffron" : "text-line")} />
            ))}
            <span className="ms-1 text-xs font-semibold text-ink">{averageRating ? averageRating.toFixed(1) : "—"}/5</span>
          </div>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-3">
            {product.reviews.length === 0 && (
              <div className="rounded-3xl border border-dashed border-line bg-paper/60 p-8 text-center text-sm text-muted">
                {t("noReviews")}
              </div>
            )}
            {product.reviews.map((review) => (
              <article key={review.id} className="rounded-2xl border border-line bg-paper p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1 text-saffron">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className={cn("h-3.5 w-3.5", index < review.rating ? "fill-saffron" : "text-line")} />
                    ))}
                  </div>
                  <span className="text-[11px] text-muted">{formatDate(review.createdAt)}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink/80">{review.comment}</p>
                <p className="mt-3 text-xs font-bold text-ink">{review.name}</p>
              </article>
            ))}
          </div>
          <ReviewForm productId={product.id} slug={product.slug} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-bold text-ink">{t("relatedProducts")}</h2>
            <Link href={`/shop?category=${product.category.slug}`} className="text-xs font-bold text-forest hover:underline">
              {t("viewAll")}
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
