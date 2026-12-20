import Link from "next/link";
import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteProductAction, toggleProductActiveAction } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRs, savingsPercent } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export const metadata = { title: "Admin products" };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const products = await prisma.product.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q } },
            { nameUr: { contains: q } },
            { slug: { contains: q } },
            { category: { name: { contains: q } } },
          ],
        }
      : {},
    include: {
      category: { select: { name: true, emoji: true } },
      variants: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">Catalogue</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">Products</h1>
          <p className="mt-1 text-sm text-muted">{products.length} products · single &amp; bulk pricing.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <form className="flex gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                name="q"
                defaultValue={q}
                placeholder="Search products…"
                className="input h-10 w-52 py-2 ps-9 text-xs"
              />
            </div>
            <button type="submit" className="btn-outline h-10 px-4 text-xs">Search</button>
          </form>
          <Link href="/admin/products/new" className="btn-primary h-10 text-xs">
            <Plus className="h-4 w-4" /> New product
          </Link>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-paper/60 p-10 text-center">
          <p className="text-sm font-semibold text-ink">No products found</p>
          <p className="mt-1 text-xs text-muted">Create your first product or clear the search.</p>
          <Link href="/admin/products/new" className="btn-primary mt-4 text-xs">New product</Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-paper">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-cream/70 text-[10px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 text-start font-bold">Product</th>
                  <th className="px-3 py-3 text-start font-bold">Category</th>
                  <th className="px-3 py-3 text-start font-bold">Sizes</th>
                  <th className="px-3 py-3 text-start font-bold">Retail from</th>
                  <th className="px-3 py-3 text-start font-bold">Bulk from</th>
                  <th className="px-3 py-3 text-start font-bold">Stock</th>
                  <th className="px-3 py-3 text-start font-bold">Status</th>
                  <th className="px-3 py-3 text-end font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const retailFrom = Math.min(...product.variants.map((variant) => variant.retailPrice));
                  const bulkFrom = Math.min(...product.variants.map((variant) => variant.wholesalePrice));
                  const minQty = Math.min(...product.variants.map((variant) => variant.wholesaleMinQty));
                  const maxDiscount = Math.max(...product.variants.map((variant) => savingsPercent(variant)));
                  const stock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
                  return (
                    <tr key={product.id} className="border-t border-line/70 hover:bg-cream/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sand text-base">{product.emoji}</span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink">{product.name}</p>
                            <p className="truncate text-[10px] text-muted">/{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-muted">{product.category.emoji} {product.category.name}</td>
                      <td className="px-3 py-3">
                        <span className="flex flex-wrap gap-1">
                          {product.variants.map((variant) => (
                            <span key={variant.id} className="rounded-full bg-cream px-2 py-0.5 text-[10px] text-muted">{variant.label}</span>
                          ))}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-semibold text-ink">{formatRs(retailFrom)}</td>
                      <td className="px-3 py-3">
                        <span className="block font-semibold text-leaf">{formatRs(bulkFrom)}</span>
                        <span className="mt-0.5 block text-[10px] text-muted">{minQty}+ qty · {maxDiscount}% off</span>
                      </td>
                      <td className={cn("px-3 py-3 font-semibold", stock === 0 ? "text-rose" : stock < 20 ? "text-saffron" : "text-ink")}>
                        {stock}
                      </td>
                      <td className="px-3 py-3">
                        <span className={cn("badge", product.isActive ? "bg-leaf-100 text-forest" : "bg-sand text-muted")}>
                          {product.isActive ? "Active" : "Hidden"}
                        </span>
                        {product.isFeatured && <span className="badge ms-1 bg-saffron-100 text-forest">★</span>}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="grid h-8 w-8 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-forest"
                            aria-label="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>
                          <form action={toggleProductActiveAction}>
                            <input type="hidden" name="id" value={product.id} />
                            <button
                              type="submit"
                              className="grid h-8 w-8 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-forest"
                              aria-label={product.isActive ? "Hide" : "Show"}
                            >
                              {product.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                          </form>
                          <form action={deleteProductAction}>
                            <input type="hidden" name="id" value={product.id} />
                            <ConfirmButton
                              className="grid h-8 w-8 place-items-center rounded-full text-muted transition hover:bg-rose-100 hover:text-rose"
                              message={`Delete "${product.name}"? This cannot be undone.`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </ConfirmButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
