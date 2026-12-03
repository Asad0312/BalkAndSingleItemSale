import Link from "next/link";
import { ArrowRight, PackageSearch } from "lucide-react";
import { Footer } from "@/components/shop/footer";
import { Header } from "@/components/shop/header";
import { getCurrentUser } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { prisma } from "@/lib/prisma";

export default async function NotFound() {
  const [locale, user, categories] = await Promise.all([
    getLocale(),
    getCurrentUser(),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        categories={categories.map((category) => ({
          id: category.id,
          name: category.name,
          nameUr: category.nameUr,
          slug: category.slug,
          emoji: category.emoji,
        }))}
        user={
          user
            ? {
                name: user.name,
                email: user.email,
                role: user.role,
                wholesaleStatus: user.wholesaleStatus,
              }
            : null
        }
      />
      <main className="flex-1">
        <div className="container-x grid min-h-[70vh] place-items-center py-16">
          <div className="max-w-md text-center">
            <span className="mx-auto grid h-20 w-20 place-items-center rounded-[2rem] bg-sand text-forest">
              <PackageSearch className="h-9 w-9" />
            </span>
            <p className="mt-5 font-display text-6xl font-black text-forest">404</p>
            <h1 className="mt-2 font-display text-2xl font-bold text-ink">{t(locale, "pageNotFound")}</h1>
            <p className="mt-2 text-sm text-muted">{t(locale, "pageNotFoundText")}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/" className="btn-primary text-xs">
                {t(locale, "goHome")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link href="/shop" className="btn-outline text-xs">
                {t(locale, "shopNow")}
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer locale={locale} categories={categories} />
    </div>
  );
}
