"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Phone,
  Search,
  ShoppingBag,
  Store,
  Truck,
  User,
  X,
} from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useI18n } from "@/components/providers/locale-provider";
import { LanguageToggle } from "@/components/shop/language-toggle";
import { localizedName } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn, initials } from "@/lib/utils";
import { logoutAction } from "@/app/actions/auth";

export type HeaderCategory = {
  id: string;
  name: string;
  nameUr: string;
  slug: string;
  emoji: string;
};

export type HeaderUser = {
  name: string;
  email: string;
  role: string;
  wholesaleStatus: string;
};

export function Header({ categories, user }: { categories: HeaderCategory[]; user: HeaderUser | null }) {
  const { t, locale } = useI18n();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isWholesale = user?.wholesaleStatus === "APPROVED";

  function SearchForm({ className }: { className?: string }) {
    return (
      <form action="/shop" className={cn("relative", className)}>
        <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          name="q"
          placeholder={t("searchPlaceholder")}
          className="h-11 w-full rounded-full border border-line bg-paper ps-11 pe-24 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-leaf focus:ring-4 focus:ring-leaf/10"
        />
        <button
          type="submit"
          className="absolute end-1 top-1 h-9 rounded-full bg-forest px-4 text-xs font-semibold text-cream transition hover:bg-forest-700"
        >
          {t("search")}
        </button>
      </form>
    );
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-forest text-cream">
        <div className="container-x flex h-9 items-center justify-between gap-3 text-[11px] font-medium">
          <p className="flex min-w-0 items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 shrink-0 text-saffron" />
            <span className="truncate">{site.freePickupNote}</span>
          </p>
          <div className="flex shrink-0 items-center gap-3">
            <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hidden items-center gap-1.5 hover:text-saffron sm:flex">
              <Phone className="h-3.5 w-3.5" />
              {site.phoneDisplay}
            </a>
            <Link href="/track-order" className="hidden hover:text-saffron md:inline">
              {t("trackOrder")}
            </Link>
            <LanguageToggle compact />
          </div>
        </div>
      </div>

      <div className="border-b border-line bg-cream/95 backdrop-blur">
        <div className="container-x flex h-[70px] items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-paper text-ink md:hidden"
            aria-label={t("menu")}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="relative grid h-10 w-10 place-items-center rounded-2xl bg-forest text-cream shadow-soft">
              <Package className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-cream bg-saffron" />
            </span>
            <span className="leading-none">
              <span className="font-display text-lg font-bold tracking-tight text-ink min-[360px]:text-xl">{site.name}</span>
              <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.18em] text-muted min-[360px]:block">
                {locale === "ur" ? site.taglineUr : site.tagline}
              </span>
            </span>
          </Link>

          <SearchForm className="hidden flex-1 px-4 md:block" />

          <div className="ms-auto flex items-center gap-1.5">
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden items-center gap-1.5 rounded-full border border-forest/15 px-3 py-2 text-xs font-semibold text-forest hover:bg-forest/5 lg:flex"
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin
              </Link>
            )}

            <Link
              href="/wishlist"
              className="hidden h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-forest/5 sm:grid"
              aria-label={t("wishlist")}
            >
              <Heart className="h-5 w-5" />
            </Link>

            {user ? (
              <Link
                href="/account"
                className="flex items-center gap-2 rounded-full border border-line bg-paper py-1 pe-3 ps-1 transition hover:border-leaf/40"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-leaf-100 text-xs font-bold text-forest">
                  {initials(user.name)}
                </span>
                <span className="hidden max-w-[90px] truncate text-xs font-semibold text-ink lg:block">
                  {user.name.split(" ")[0]}
                </span>
                {isWholesale && <span className="hidden rounded-full bg-forest px-1.5 py-0.5 text-[9px] font-bold uppercase text-cream xl:inline">B2B</span>}
              </Link>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink transition hover:border-leaf/40"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">{t("login")}</span>
              </Link>
            )}

            <Link
              href="/cart"
              className="relative grid h-10 w-10 place-items-center rounded-full bg-forest text-cream transition hover:bg-forest-700"
              aria-label={t("cart")}
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {count > 0 && (
                <span className="absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-cream bg-saffron px-1 text-[10px] font-bold text-forest">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
          </div>
        </div>

        <div className="container-x pb-3 md:hidden">
          <SearchForm />
        </div>

        <nav className="hidden border-t border-line/70 md:block">
          <div className="container-x no-scrollbar flex items-center gap-1 overflow-x-auto py-1.5">
            <Link
              href="/shop"
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition hover:bg-forest/5",
                pathname === "/shop" ? "bg-forest text-cream hover:bg-forest" : "text-ink"
              )}
            >
              <Store className="h-3.5 w-3.5" />
              {t("allProducts")}
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${category.slug}`}
                className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-muted transition hover:bg-forest/5 hover:text-ink"
              >
                <span aria-hidden>{category.emoji}</span>
                {localizedName(category, locale)}
              </Link>
            ))}
            <Link
              href="/wholesale"
              className={cn(
                "ms-auto flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition",
                pathname === "/wholesale" ? "bg-forest text-cream" : "bg-saffron-100 text-forest hover:bg-saffron/40"
              )}
            >
              <ChevronDown className="h-3.5 w-3.5 rotate-[-90deg]" />
              {t("wholesale")}
            </Link>
          </div>
        </nav>
      </div>

      {open && (
        <div className="max-h-[calc(100vh-110px)] overflow-y-auto border-b border-line bg-paper shadow-soft md:hidden">
          <div className="container-x space-y-1 py-4">
            <Link onClick={() => setOpen(false)} href="/" className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold hover:bg-cream">
              <Store className="h-4 w-4 text-leaf" /> {t("home")}
            </Link>
            <Link onClick={() => setOpen(false)} href="/shop" className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold hover:bg-cream">
              <Package className="h-4 w-4 text-leaf" /> {t("allProducts")}
            </Link>
            <div className="my-2 border-t border-line" />
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{t("category")}</p>
            {categories.map((category) => (
              <Link
                key={category.id}
                onClick={() => setOpen(false)}
                href={`/shop?category=${category.slug}`}
                className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm hover:bg-cream"
              >
                <span aria-hidden className="text-base">{category.emoji}</span>
                {localizedName(category, locale)}
              </Link>
            ))}
            <div className="my-2 border-t border-line" />
            <Link onClick={() => setOpen(false)} href="/wholesale" className="flex items-center gap-3 rounded-2xl bg-saffron-100 px-3 py-3 text-sm font-bold text-forest">
              <ChevronDown className="h-4 w-4 rotate-[-90deg]" /> {t("wholesale")}
            </Link>
            <Link onClick={() => setOpen(false)} href="/wishlist" className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold hover:bg-cream">
              <Heart className="h-4 w-4 text-rose" /> {t("wishlist")}
            </Link>
            <Link onClick={() => setOpen(false)} href="/track-order" className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold hover:bg-cream">
              <Truck className="h-4 w-4 text-leaf" /> {t("trackOrder")}
            </Link>
            <Link onClick={() => setOpen(false)} href={user ? "/account" : "/login"} className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold hover:bg-cream">
              <User className="h-4 w-4 text-leaf" /> {user ? t("account") : t("login")}
            </Link>
            {user?.role === "ADMIN" && (
              <Link onClick={() => setOpen(false)} href="/admin" className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold hover:bg-cream">
                <LayoutDashboard className="h-4 w-4 text-leaf" /> Admin panel
              </Link>
            )}
            {user && (
              <form action={logoutAction}>
                <button type="submit" className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold text-rose hover:bg-rose-100">
                  <LogOut className="h-4 w-4" /> {t("logout")}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
