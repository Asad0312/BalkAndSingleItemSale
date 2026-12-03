import Link from "next/link";
import { ChevronLeft, ChevronRight, Home, SearchX, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
import { SortSelect } from "@/components/shop/sort-select";
import { getCurrentUser } from "@/lib/auth";
import { localizedName, t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { prisma } from "@/lib/prisma";

const PER_PAGE = 12;

function buildHref(params: Record<string, string | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) query.set(key, value);
  }
  const qs = query.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const readParam = (key: string) => (typeof sp[key] === "string" ? (sp[key] as string) : "");

  const q = readParam("q").trim();
  const categorySlug = readParam("category");
  const sort = readParam("sort") || "newest";
  const requestedPage = Math.max(1, Number.parseInt(readParam("page") || "1", 10) || 1);

  const [locale, user, categories] = await Promise.all([
    getLocale(),
    getCurrentUser(),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    }),
  ]);

  const activeCategory = categories.find((category) => category.slug === categorySlug) ?? null;

  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      ...(activeCategory ? { categoryId: activeCategory.id } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { nameUr: { contains: q } },
              { description: { contains: q } },
              { category: { name: { contains: q } } },
            ],
          }
        : {}),
    },
    include: { category: true, variants: { orderBy: { sortOrder: "asc" } } },
  });

  const minPrice = (product: (typeof products)[number]) =>
    Math.min(...product.variants.map((variant) => variant.retailPrice));

  const sorted = [...products].sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return minPrice(a) - minPrice(b);
      case "price-desc":
        return minPrice(b) - minPrice(a);
      case "featured":
        return Number(b.isFeatured) - Number(a.isFeatured) || b.createdAt.getTime() - a.createdAt.getTime();
      case "name":
        return localizedName(a, locale).localeCompare(localizedName(b, locale));
      default:
        return b.createdAt.getTime() - a.createdAt.getTime();
    }
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(requestedPage, totalPages);
  const pageItems = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const baseParams = { q, category: categorySlug, sort };

  return (
    <div className="container-x py-8 lg:py-12">
      <nav className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-forest">
          <Home className="h-3.5 w-3.5" /> {t(locale, "home")}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
        <span className="font-semibold text-ink">{activeCategory ? localizedName(activeCategory, locale) : t(locale, "shop")}</span>
      </nav>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">
            {activeCategory ? localizedName(activeCategory, locale) : q ? `“${q}”` : t(locale, "shopTitle")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            {activeCategory?.description || t(locale, "shopSubtitle")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="chip bg-paper">
            <Sparkles className="h-3.5 w-3.5 text-saffron" /> {total} {t(locale, "results")}
          </span>
          <SortSelect value={sort} params={baseParams} />
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1 no-scrollbar lg:hidden">
        <Link
          href={buildHref({ q, sort })}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
            !activeCategory ? "border-forest bg-forest text-cream" : "border-line bg-paper text-ink"
          }`}
        >
          {t(locale, "allProducts")}
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={buildHref({ q, sort, category: category.slug })}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
              activeCategory?.id === category.id ? "border-forest bg-forest text-cream" : "border-line bg-paper text-ink"
            }`}
          >
            {category.emoji} {localizedName(category, locale)}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-36 space-y-5">
            <div className="card p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{t(locale, "category")}</p>
              <nav className="mt-3 space-y-1">
                <Link
                  href={buildHref({ q, sort })}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    !activeCategory ? "bg-forest text-cream" : "text-ink hover:bg-cream"
                  }`}
                >
                  <span>{t(locale, "allProducts")}</span>
                  <span className={!activeCategory ? "text-cream/60" : "text-muted"}>{products.length === total ? total : ""}</span>
                </Link>
                {categories.map((category) => {
                  const active = activeCategory?.id === category.id;
                  return (
                    <Link
                      key={category.id}
                      href={buildHref({ q, sort, category: category.slug })}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                        active ? "bg-forest text-cream" : "text-ink hover:bg-cream"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span aria-hidden>{category.emoji}</span>
                        {localizedName(category, locale)}
                      </span>
                      <span className={active ? "text-cream/60" : "text-muted"}>{category._count.products}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-forest p-5 text-cream">
              <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-saffron/25 blur-xl" />
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-saffron">{t(locale, "wholesale")}</p>
              <p className="mt-2 text-sm font-semibold leading-snug">{t(locale, "bulkCtaTitle")}</p>
              <p className="mt-2 text-[11px] leading-relaxed text-cream/60">{t(locale, "wholesaleBenefit1Text")}</p>
              <Link href="/wholesale" className="mt-4 inline-flex items-center gap-1 rounded-full bg-saffron px-3 py-2 text-[11px] font-bold text-forest">
                {t(locale, "bulkCtaApply")}
              </Link>
            </div>
          </div>
        </aside>

        <div>
          {pageItems.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
                {pageItems.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <Link
                    href={buildHref({ ...baseParams, page: String(Math.max(1, page - 1)) })}
                    aria-disabled={page === 1}
                    className={`inline-flex h-10 items-center gap-1 rounded-full border border-line px-4 text-xs font-semibold ${
                      page === 1 ? "pointer-events-none opacity-40" : "bg-paper hover:border-leaf"
                    }`}
                  >
                    <ChevronLeft className="h-4 w-4 rtl:rotate-180" /> {t(locale, "previous")}
                  </Link>
                  <span className="px-3 text-xs font-semibold text-muted">
                    {t(locale, "page")} {page} / {totalPages}
                  </span>
                  <Link
                    href={buildHref({ ...baseParams, page: String(Math.min(totalPages, page + 1)) })}
                    aria-disabled={page === totalPages}
                    className={`inline-flex h-10 items-center gap-1 rounded-full border border-line px-4 text-xs font-semibold ${
                      page === totalPages ? "pointer-events-none opacity-40" : "bg-paper hover:border-leaf"
                    }`}
                  >
                    {t(locale, "next")} <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                </div>
              )}
            </>
          ) : (
            <div className="grid min-h-[320px] place-items-center rounded-3xl border border-dashed border-line bg-paper/60 p-10 text-center">
              <div>
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sand text-muted">
                  <SearchX className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-display text-xl font-bold text-ink">{t(locale, "noProducts")}</h2>
                <p className="mt-2 text-sm text-muted">{t(locale, "noProductsText")}</p>
                <Link href="/shop" className="btn-primary mt-5 text-xs">
                  {t(locale, "resetFilters")}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
