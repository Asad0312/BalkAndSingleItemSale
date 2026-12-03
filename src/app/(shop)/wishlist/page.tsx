"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, Loader2 } from "lucide-react";
import { ProductCard, type CardProduct } from "@/components/shop/product-card";
import { useI18n } from "@/components/providers/locale-provider";
import { readWishlist } from "@/components/shop/wishlist-button";

export default function WishlistPage() {
  const { t } = useI18n();
  const [products, setProducts] = useState<CardProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      const ids = readWishlist();
      if (ids.length === 0) {
        if (active) {
          setProducts([]);
          setLoading(false);
        }
        return;
      }
      try {
        const response = await fetch(`/api/products?ids=${encodeURIComponent(ids.join(","))}`, {
          cache: "no-store",
        });
        const data = await response.json();
        if (active) setProducts(Array.isArray(data.products) ? data.products : []);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    const sync = () => {
      setLoading(true);
      load();
    };
    window.addEventListener("wishlist-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      active = false;
      window.removeEventListener("wishlist-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <div className="container-x py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">
            <Heart className="h-3.5 w-3.5" /> {t("wishlist")}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">{t("wishlist")}</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            {products.length > 0
              ? `${products.length} ${t("items")} · ${t("cartEmptyText")}`
              : t("cartEmptyText")}
          </p>
        </div>
        <Link href="/shop" className="btn-outline text-xs">
          {t("continueShopping")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-80 animate-pulse rounded-3xl bg-sand/60" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-10 rounded-[2rem] border border-dashed border-line bg-paper/70 p-12 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sand text-rose">
            <Heart className="h-7 w-7" />
          </span>
          <h2 className="mt-5 font-display text-2xl font-bold text-ink">{t("wishlist")}</h2>
          <p className="mt-2 text-sm text-muted">{t("noProductsText")}</p>
          <Link href="/shop" className="btn-primary mt-6">
            {t("shopNow")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {loading && (
        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted">
          <Loader2 className="h-4 w-4 animate-spin" /> {t("loading")}
        </p>
      )}
    </div>
  );
}
