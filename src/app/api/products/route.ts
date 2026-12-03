import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ids = (searchParams.get("ids") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 60);

  if (ids.length === 0) {
    return NextResponse.json({ products: [] });
  }

  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    include: {
      category: { select: { name: true, nameUr: true } },
      variants: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          label: true,
          retailPrice: true,
          wholesalePrice: true,
          wholesaleMinQty: true,
          stock: true,
        },
      },
    },
  });

  return NextResponse.json({
    products: products.map((product) => ({
      id: product.id,
      name: product.name,
      nameUr: product.nameUr,
      slug: product.slug,
      emoji: product.emoji,
      imageUrl: product.imageUrl,
      category: product.category,
      variants: product.variants,
    })),
  });
}
