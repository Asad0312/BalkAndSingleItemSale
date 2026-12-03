import { Footer } from "@/components/shop/footer";
import { Header } from "@/components/shop/header";
import { getCurrentUser } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { prisma } from "@/lib/prisma";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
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
      <main className="flex-1">{children}</main>
      <Footer locale={locale} categories={categories} />
    </div>
  );
}
