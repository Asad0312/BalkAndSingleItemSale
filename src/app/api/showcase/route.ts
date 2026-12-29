import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * Public read-only snapshot of the storefront used by the standalone
 * ASYALE showcase SPA. Only public catalogue data is returned.
 */
export async function GET() {
  try {
    const now = new Date();
    const [products, categories, branches, adVideos, reviews, productCount, branchCount, orderCount] =
      await Promise.all([
        prisma.product.findMany({
          where: { isActive: true },
          orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
          take: 60,
          include: {
            category: { select: { name: true, nameUr: true, slug: true } },
            variants: {
              orderBy: { sortOrder: "asc" },
              select: {
                label: true,
                retailPrice: true,
                wholesalePrice: true,
                wholesaleMinQty: true,
                stock: true,
              },
            },
          },
        }),
        prisma.category.findMany({
          orderBy: { sortOrder: "asc" },
          include: { _count: { select: { products: true } } },
        }),
        prisma.branch.findMany({
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          select: { name: true, address: true, city: true, phone: true, hours: true },
        }),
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
        prisma.review.findMany({
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
          take: 6,
          include: { product: { select: { name: true, slug: true } } },
        }),
        prisma.product.count({ where: { isActive: true } }),
        prisma.branch.count({ where: { isActive: true } }),
        prisma.order.count(),
      ]);

    return NextResponse.json(
      {
        store: {
          name: site.name,
          tagline: site.tagline,
          description: site.description,
          phone: site.phone,
          phoneDisplay: site.phoneDisplay,
          whatsapp: site.whatsapp,
          email: site.email,
          address: site.address,
          city: site.city,
          hours: site.hours,
          instagram: site.instagram,
          facebook: site.facebook,
          freePickupNote: site.freePickupNote,
        },
        stats: { products: productCount, branches: branchCount, orders: orderCount },
        categories: categories.map((category) => ({
          id: category.id,
          name: category.name,
          nameUr: category.nameUr,
          slug: category.slug,
          emoji: category.emoji,
          count: category._count.products,
        })),
        products: products.map((product) => ({
          id: product.id,
          name: product.name,
          nameUr: product.nameUr,
          slug: product.slug,
          description: product.description,
          descriptionUr: product.descriptionUr,
          emoji: product.emoji,
          imageUrl: product.imageUrl,
          discountBadge: product.discountBadge,
          isFeatured: product.isFeatured,
          category: product.category,
          variants: product.variants,
        })),
        branches,
        ads: adVideos,
        reviews: reviews.map((review) => ({
          id: review.id,
          name: review.name,
          rating: review.rating,
          comment: review.comment,
          productName: review.product.name,
          productSlug: review.product.slug,
        })),
      },
      {
        headers: {
          ...CORS_HEADERS,
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    console.error("[api/showcase] failed to load showcase data", error);
    return NextResponse.json(
      { error: "Showcase data is temporarily unavailable." },
      { status: 500, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
    );
  }
}
