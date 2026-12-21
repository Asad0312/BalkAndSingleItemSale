import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  CreditCard,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
import { ProductArt } from "@/components/shop/product-art";
import { AdVideoShowcase } from "@/components/shop/ad-video-showcase";
import { getCurrentUser, hasWholesaleRate } from "@/lib/auth";
import { localizedName, t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { formatRs, savingsPercent } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { site, whatsappLink } from "@/lib/site";

export default async function HomePage() {
  const now = new Date();
  const [locale, user, categories, featured, latest, reviews, productCount, branchCount, orderCount, adVideos] =
    await Promise.all([
      getLocale(),
      getCurrentUser(),
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { products: true } } },
      }),
      prisma.product.findMany({
        where: { isActive: true, isFeatured: true },
        include: { category: true, variants: { orderBy: { sortOrder: "asc" } } },
        take: 8,
      }),
      prisma.product.findMany({
        where: { isActive: true },
        include: { category: true, variants: { orderBy: { sortOrder: "asc" } } },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.review.findMany({
        where: { isApproved: true },
        include: { product: { select: { name: true, nameUr: true, slug: true } } },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.branch.count({ where: { isActive: true } }),
      prisma.order.count(),
      prisma.adVideo.findMany({
        where: {
          isActive: true,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        take: 12,
        select: {
          id: true,
          title: true,
          titleUr: true,
          videoUrl: true,
          linkUrl: true,
          ctaLabel: true,
          ctaLabelUr: true,
        },
      }),
    ]);

  const bulkProduct = featured[0] ?? latest[0] ?? null;
  const singleProduct = featured[1] ?? latest[0] ?? null;
  const bulkVariant = bulkProduct
    ? [...bulkProduct.variants].sort((a, b) => a.wholesalePrice - b.wholesalePrice)[0]
    : null;
  const singleVariant = singleProduct
    ? [...singleProduct.variants].sort((a, b) => a.retailPrice - b.retailPrice)[0]
    : null;
  const wholesaleUnlocked = bulkVariant ? savingsPercent(bulkVariant) : 0;

  const trustItems = [
    { icon: Truck, title: t(locale, "trustPickupTitle"), text: t(locale, "trustPickupText") },
    { icon: CreditCard, title: t(locale, "trustPaymentTitle"), text: t(locale, "trustPaymentText") },
    { icon: ShieldCheck, title: t(locale, "trustQualityTitle"), text: t(locale, "trustQualityText") },
    { icon: MessageCircle, title: t(locale, "trustSupportTitle"), text: t(locale, "trustSupportText") },
  ];

  const steps = [
    { title: t(locale, "howStep1Title"), text: t(locale, "howStep1Text"), icon: Package },
    { title: t(locale, "howStep2Title"), text: t(locale, "howStep2Text"), icon: Sparkles },
    { title: t(locale, "howStep3Title"), text: t(locale, "howStep3Text"), icon: Store },
  ];

  const categoryTones = [
    "bg-[#e3f3fd]",
    "bg-[#fdf5dc]",
    "bg-[#e9f6fe]",
    "bg-[#f9e9b8]",
    "bg-[#dceffc]",
    "bg-[#fbf0cd]",
  ];

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-30" />
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-saffron/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-leaf/15 blur-3xl" />

        <div className="container-x relative grid gap-12 py-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-20">
          <div>
            <span className="badge bg-saffron-100 text-forest ring-1 ring-inset ring-saffron/40">
              <Sparkles className="h-3 w-3" />
              {t(locale, "heroBadge")}
            </span>
            <h1 className="mt-5 font-display text-[2.9rem] font-bold leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-[4.6rem]">
              <span className="block">{t(locale, "heroTitle1")}</span>
              <span className="relative inline-block text-forest">
                {t(locale, "heroTitle2")}
                <svg
                  viewBox="0 0 300 16"
                  fill="none"
                  aria-hidden
                  className="absolute -bottom-1 left-0 h-3 w-full text-saffron"
                  preserveAspectRatio="none"
                >
                  <path d="M3 11C60 3 150 2 297 8" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted">{t(locale, "heroSubtitle")}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-primary px-6 py-3.5">
                {t(locale, "heroCtaShop")}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link href="/wholesale" className="btn-outline px-6 py-3.5">
                {t(locale, "heroCtaWholesale")}
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{t(locale, "heroStatProducts")}</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-ink">{productCount}+</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{t(locale, "heroStatCities")}</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-ink">{branchCount}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{t(locale, "heroStatOrders")}</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-ink">{orderCount}+</dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="pointer-events-none absolute -top-6 right-6 h-28 w-28 rounded-full bg-saffron/30 blur-2xl" />
            <div className="grid grid-cols-2 gap-4">
              <div className="relative z-10 rounded-[2rem] border border-line bg-paper p-3.5 shadow-soft">
                <ProductArt
                  emoji={singleProduct?.emoji ?? "🌿"}
                  name={singleProduct?.name ?? "Fragrance oil"}
                  imageUrl={singleProduct?.imageUrl}
                  className="aspect-[4/3] w-full rounded-2xl"
                  emojiClassName="text-5xl"
                />
                <div className="mt-3 px-1">
                  <span className="badge bg-sand text-forest">{t(locale, "heroVisualRetail")}</span>
                  <p className="mt-2 line-clamp-1 text-xs font-semibold text-ink">
                    {singleProduct ? localizedName(singleProduct, locale) : "Signature Oil"} · {singleVariant?.label ?? "100 ml"}
                  </p>
                  <p className="font-display text-xl font-bold text-ink">
                    {singleVariant ? formatRs(singleVariant.retailPrice) : "Rs 3,600"}
                  </p>
                  <p className="text-[10px] font-medium text-muted">{t(locale, "heroRetailNote")}</p>
                </div>
              </div>

              <div className="relative z-20 mt-12 rounded-[2rem] bg-forest p-3.5 text-cream shadow-soft">
                <div className="absolute -top-3 left-3 rounded-full bg-saffron px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-forest">
                  {wholesaleUnlocked > 0 ? t(locale, "savePercent", { percent: wholesaleUnlocked }) : t(locale, "bulkRate")}
                </div>
                <ProductArt
                  emoji={bulkProduct?.emoji ?? "🧴"}
                  name={bulkProduct?.name ?? "Bulk pack"}
                  imageUrl={bulkProduct?.imageUrl}
                  className="aspect-[4/3] w-full rounded-2xl"
                  emojiClassName="text-5xl"
                />
                <div className="mt-3 px-1">
                  <span className="badge bg-cream/15 text-saffron">{t(locale, "heroVisualBulk")}</span>
                  <p className="mt-2 line-clamp-1 text-xs font-semibold text-cream">
                    {bulkProduct ? localizedName(bulkProduct, locale) : "Bulk carton"} · {bulkVariant?.wholesaleMinQty ?? 10}+
                  </p>
                  <p className="font-display text-xl font-bold text-saffron">
                    {bulkVariant ? formatRs(bulkVariant.wholesalePrice) : "Rs 3,000"}
                  </p>
                  <p className="text-[10px] font-medium text-cream/55">{t(locale, "heroBulkNote")}</p>
                </div>
              </div>
            </div>

            <div className="relative z-30 mx-auto -mt-4 flex w-fit items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 shadow-soft">
              <BadgeCheck className="h-4 w-4 text-leaf" />
              <span className="text-[11px] font-semibold text-ink">{t(locale, "heroVisualNote")}</span>
            </div>
          </div>
        </div>
      </section>

      {adVideos.length > 0 && <AdVideoShowcase ads={adVideos} />}

      <section className="border-b border-line bg-paper/60">
        <div className="container-x grid grid-cols-2 gap-4 py-6 sm:grid-cols-4">
          {trustItems.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-leaf-100 text-forest">
                <item.icon className="h-[18px] w-[18px]" />
              </span>
              <div>
                <p className="text-xs font-bold text-ink">{item.title}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-14 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">{t(locale, "category")}</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">{t(locale, "categoriesTitle")}</h2>
            <p className="mt-2 max-w-lg text-sm text-muted">{t(locale, "categoriesSubtitle")}</p>
          </div>
          <Link href="/shop" className="btn-ghost text-xs font-bold text-forest">
            {t(locale, "viewAll")} <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/shop?category=${category.slug}`}
              className={`group relative overflow-hidden rounded-3xl border border-line p-4 transition duration-300 hover:-translate-y-1 hover:shadow-soft ${categoryTones[index % categoryTones.length]}`}
            >
              <span className="text-3xl transition duration-300 group-hover:scale-110" aria-hidden>
                {category.emoji}
              </span>
              <p className="mt-3 font-display text-sm font-bold leading-snug text-ink">
                {localizedName(category, locale)}
              </p>
              <p className="mt-1 text-[11px] font-medium text-muted">
                {category._count.products} {t(locale, "items")}
              </p>
              <ArrowUpRight className="absolute end-3 top-3 h-4 w-4 text-ink/30 transition group-hover:text-forest" />
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-paper/70">
        <div className="container-x py-14 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">{t(locale, "howTitle")}</p>
              <h2 className="mt-2 max-w-xl font-display text-3xl font-bold text-ink sm:text-4xl">
                {t(locale, "howSubtitle")}
              </h2>
            </div>
            <Link href="/wholesale" className="btn-outline text-xs">
              {t(locale, "learnMore")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>

          <div className="relative mt-10 grid gap-4 md:grid-cols-3">
            <div className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden border-t-2 border-dashed border-line md:block" />
            {steps.map((step, index) => (
              <div key={step.title} className="relative rounded-3xl border border-line bg-cream p-6">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest text-sm font-black text-saffron">
                    0{index + 1}
                  </span>
                  <step.icon className="h-5 w-5 text-leaf" />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-14 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">{t(locale, "featured")}</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">{t(locale, "featuredTitle")}</h2>
            <p className="mt-2 text-sm text-muted">{t(locale, "featuredSubtitle")}</p>
          </div>
          <Link href="/shop" className="btn-ghost text-xs font-bold text-forest">
            {t(locale, "viewAll")} <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {(featured.length ? featured : latest).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="container-x pb-4">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-deep px-6 py-12 text-cream sm:px-10 lg:px-14 lg:py-16">
          <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-saffron/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-leaf/30 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <span className="badge bg-saffron text-forest">{t(locale, "wholesale")}</span>
              <h2 className="mt-4 max-w-xl font-display text-3xl font-bold leading-tight sm:text-4xl">
                {t(locale, "bulkCtaTitle")}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream/70">{t(locale, "bulkCtaText")}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/wholesale" className="btn-saffron px-6">
                  {t(locale, "bulkCtaApply")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
                <a
                  href={whatsappLink("Salam! I want to know more about wholesale rates at Bulkly.")}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/25 px-6 py-3 text-sm font-semibold text-cream transition hover:bg-cream/10"
                >
                  <MessageCircle className="h-4 w-4" /> {t(locale, "bulkCtaWhatsapp")}
                </a>
              </div>
            </div>

            <div className="grid gap-3">
              {[
                { number: "10+", label: t(locale, "wholesaleTierRow2"), value: t(locale, "wholesaleTierRow2Value") },
                { number: "1", label: t(locale, "wholesaleTierRow1"), value: t(locale, "wholesaleTierRow1Value") },
                { number: "B2B", label: t(locale, "wholesaleTierRow3"), value: t(locale, "wholesaleTierRow3Value") },
              ].map((row) => (
                <div key={row.number} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <span className="grid h-11 w-12 shrink-0 place-items-center rounded-xl bg-saffron text-xs font-black text-forest">
                    {row.number}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] text-cream/60">{row.label}</p>
                    <p className="text-sm font-bold text-cream">{row.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {latest.length > 0 && (
        <section className="container-x py-14 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">{t(locale, "featured")}</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
                {locale === "ur" ? "نئی آمد" : "New arrivals"}
              </h2>
            </div>
            <Link href="/shop?sort=newest" className="btn-ghost text-xs font-bold text-forest">
              {t(locale, "viewAll")} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {latest.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section className="border-y border-line bg-paper/70">
          <div className="container-x py-14 lg:py-20">
            <div className="text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">{t(locale, "reviews")}</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">{t(locale, "reviewsTitle")}</h2>
              <p className="mt-2 text-sm text-muted">{t(locale, "reviewsSubtitle")}</p>
            </div>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {reviews.map((review) => (
                <figure key={review.id} className="flex h-full flex-col rounded-3xl border border-line bg-cream p-6">
                  <div className="flex items-center gap-1 text-saffron">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className={`h-3.5 w-3.5 ${index < review.rating ? "fill-saffron" : "text-line"}`}
                      />
                    ))}
                  </div>
                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink/80">
                    “{review.comment}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4">
                    <div>
                      <p className="text-xs font-bold text-ink">{review.name}</p>
                      <p className="text-[11px] text-muted">{localizedName(review.product, locale)}</p>
                    </div>
                    <Store className="h-4 w-4 text-leaf" />
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="container-x py-14">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-line bg-saffron-100/60 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest text-saffron">
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-ink">{t(locale, "pickupAvailable")}</h2>
              <p className="mt-1 text-sm text-muted">{t(locale, "pickupAvailableText")}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="chip bg-paper"><Clock className="h-3.5 w-3.5" /> {site.hours}</span>
            <Link href="/contact" className="btn-primary text-xs">
              {t(locale, "contact")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
