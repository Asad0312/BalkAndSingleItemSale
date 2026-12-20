import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div className="space-y-5">
      <div>
        <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted hover:text-forest">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to products
        </Link>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink">New product</h1>
        <p className="mt-1 text-sm text-muted">Retail price, bulk discount % aur min qty har size ke liye set karein.</p>
      </div>
      <ProductForm categories={categories.map((category) => ({ id: category.id, name: category.name, emoji: category.emoji }))} />
    </div>
  );
}
