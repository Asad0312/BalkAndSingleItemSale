import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { variants: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted hover:text-forest">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to products
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink">Edit product</h1>
          <p className="mt-1 text-sm text-muted">{product.name}</p>
          <p className="mt-0.5 text-[11px] text-muted">Price, discount % aur bulk qty yahan se badlein.</p>
        </div>
        <Link href={`/product/${product.slug}`} className="btn-outline text-xs">
          <ExternalLink className="h-4 w-4" /> View in shop
        </Link>
      </div>

      <ProductForm
        categories={categories.map((category) => ({ id: category.id, name: category.name, emoji: category.emoji }))}
        product={{
          id: product.id,
          name: product.name,
          nameUr: product.nameUr,
          description: product.description,
          descriptionUr: product.descriptionUr,
          categoryId: product.categoryId,
          emoji: product.emoji,
          imageUrl: product.imageUrl,
          discountBadge: product.discountBadge,
          isFeatured: product.isFeatured,
          isActive: product.isActive,
          variants: product.variants.map((variant) => ({
            id: variant.id,
            label: variant.label,
            sku: variant.sku,
            retailPrice: variant.retailPrice,
            wholesalePrice: variant.wholesalePrice,
            wholesaleMinQty: variant.wholesaleMinQty,
            stock: variant.stock,
          })),
        }}
      />
    </div>
  );
}
