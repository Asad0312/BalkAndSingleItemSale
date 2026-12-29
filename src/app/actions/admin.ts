"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { ORDER_STATUSES } from "@/lib/site";
import { isValidPhone, oneOf, safeNextPath } from "@/lib/validation";
import {
  AD_VIDEO_LOCAL_PREFIX,
  isSafeAdLink,
  isSafeVideoUrl,
  parseExpiryDateInput,
} from "@/lib/ad-video";

export type ProductState = { error?: string };

const BADGE_AUTO = "__AUTO__";
const BADGE_HIDE = "__HIDE__";

function readDiscountBadge(formData: FormData) {
  const raw = String(formData.get("discountBadge") ?? BADGE_AUTO).trim();
  if (!raw || raw === BADGE_AUTO) return null;
  if (raw === BADGE_HIDE) return "";
  return raw.slice(0, 40);
}

type VariantInput = {
  id?: string;
  label: string;
  sku?: string;
  retailPrice: number;
  wholesalePrice: number;
  wholesaleMinQty: number;
  stock: number;
};

function readVariants(formData: FormData): VariantInput[] {
  const raw = String(formData.get("variants") ?? "[]");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  return parsed
    .map((row) => {
      const item = row as Record<string, unknown>;
      const label = String(item.label ?? "").trim().slice(0, 60);
      const rawRetail = Math.round(Number(item.retailPrice));
      const retailPrice = Number.isFinite(rawRetail) ? Math.min(10_000_000, Math.max(0, rawRetail)) : 0;
      const rawWholesale = Math.round(Number(item.wholesalePrice));
      const parsedWholesale = Number.isFinite(rawWholesale) ? Math.min(10_000_000, Math.max(0, rawWholesale)) : 0;
      // Discount is stored as an effective wholesale price; never let it exceed retail.
      const wholesalePrice = retailPrice > 0 ? Math.min(retailPrice, parsedWholesale) : parsedWholesale;
      const rawMinQty = Math.round(Number(item.wholesaleMinQty));
      const wholesaleMinQty = Number.isFinite(rawMinQty) ? Math.min(100_000, Math.max(1, rawMinQty)) : 1;
      const rawStock = Math.round(Number(item.stock));
      const stock = Number.isFinite(rawStock) ? Math.min(1_000_000, Math.max(0, rawStock)) : 0;
      return {
        id: typeof item.id === "string" && item.id ? item.id : undefined,
        label,
        sku: String(item.sku ?? "").trim().slice(0, 60) || undefined,
        retailPrice,
        wholesalePrice,
        wholesaleMinQty,
        stock,
      };
    })
    .filter((row) => row.label.length > 0);
}

async function uniqueSlug(base: string, ignoreId?: string) {
  const seed = slugify(base);
  let candidate = seed;
  let suffix = 2;
  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === ignoreId) return candidate;
    candidate = `${seed}-${suffix}`;
    suffix += 1;
  }
}

export async function saveProductAction(_previous: ProductState, formData: FormData): Promise<ProductState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim().slice(0, 64);
  const name = String(formData.get("name") ?? "").trim();
  const nameUr = String(formData.get("nameUr") ?? "").trim() || name;
  const description = String(formData.get("description") ?? "").trim();
  const descriptionUr = String(formData.get("descriptionUr") ?? "").trim() || description;
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const emoji = Array.from(String(formData.get("emoji") ?? "").trim()).slice(0, 4).join("") || "🧴";
  const imageUrlInput = String(formData.get("imageUrl") ?? "").trim();
  const discountBadge = readDiscountBadge(formData);
  const isFeatured = formData.get("isFeatured") === "on";
  const isActive = formData.get("isActive") === "on";
  const variants = readVariants(formData);

  if (name.length < 2 || name.length > 120) return { error: "Product name must be 2-120 characters." };
  if (nameUr.length > 120) return { error: "Urdu product name is too long." };
  if (!categoryId || categoryId.length > 64) return { error: "Please choose a category." };
  if (description.length < 10 || description.length > 5000) {
    return { error: "Description must be 10-5000 characters." };
  }
  if (descriptionUr.length > 5000) return { error: "Urdu description is too long." };
  if (variants.length === 0) return { error: "Add at least one size/variant." };
  if (variants.length > 30) return { error: "A product can have at most 30 variants." };

  let imageUrl: string | null = null;
  if (imageUrlInput) {
    if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(imageUrlInput)) {
      if (imageUrlInput.length > 2_800_000) {
        return { error: "Uploaded image is too large. Please choose a smaller image." };
      }
      imageUrl = imageUrlInput;
    } else if (/^https?:\/\/[^\s]+$/i.test(imageUrlInput) || (imageUrlInput.startsWith("/") && !imageUrlInput.startsWith("//"))) {
      if (imageUrlInput.length > 2000) return { error: "Image URL is too long." };
      imageUrl = imageUrlInput;
    } else {
      return { error: "Image URL must start with http://, https:// or /." };
    }
  }

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) return { error: "That category no longer exists." };

  try {
    if (id) {
      const existing = await prisma.product.findUnique({ where: { id }, include: { variants: true } });
      if (!existing) return { error: "Product not found." };
      const existingVariantIds = new Set(existing.variants.map((variant) => variant.id));
      if (variants.some((variant) => variant.id && !existingVariantIds.has(variant.id))) {
        return { error: "One of the variants does not belong to this product." };
      }

      const slug = await uniqueSlug(name, id);
      await prisma.product.update({
        where: { id },
        data: {
          name,
          nameUr,
          slug,
          description,
          descriptionUr,
          categoryId,
          emoji,
          imageUrl,
          discountBadge,
          isFeatured,
          isActive,
        },
      });

      const keptIds = variants.map((variant) => variant.id).filter(Boolean) as string[];
      if (keptIds.length > 0) {
        await prisma.variant.deleteMany({
          where: { productId: id, id: { notIn: keptIds } },
        });
      } else {
        await prisma.variant.deleteMany({ where: { productId: id } });
      }

      await Promise.all(
        variants.map((variant, index) =>
          variant.id
            ? prisma.variant.update({
                where: { id: variant.id },
                data: {
                  label: variant.label,
                  sku: variant.sku ?? null,
                  retailPrice: variant.retailPrice,
                  wholesalePrice: variant.wholesalePrice,
                  wholesaleMinQty: variant.wholesaleMinQty,
                  stock: variant.stock,
                  sortOrder: index,
                },
              })
            : prisma.variant.create({
                data: {
                  productId: id,
                  label: variant.label,
                  sku: variant.sku ?? null,
                  retailPrice: variant.retailPrice,
                  wholesalePrice: variant.wholesalePrice,
                  wholesaleMinQty: variant.wholesaleMinQty,
                  stock: variant.stock,
                  sortOrder: index,
                },
              })
        )
      );
    } else {
      const slug = await uniqueSlug(name);
      await prisma.product.create({
        data: {
          name,
          nameUr,
          slug,
          description,
          descriptionUr,
          categoryId,
          emoji,
          imageUrl,
          discountBadge,
          isFeatured,
          isActive,
          variants: {
            create: variants.map((variant, index) => ({
              label: variant.label,
              sku: variant.sku ?? null,
              retailPrice: variant.retailPrice,
              wholesalePrice: variant.wholesalePrice,
              wholesaleMinQty: variant.wholesaleMinQty,
              stock: variant.stock,
              sortOrder: index,
            })),
          },
        },
      });
    }
  } catch (error) {
    console.error("saveProductAction failed", error);
    return { error: "Could not save the product. Please check the fields and try again." };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim().slice(0, 64);
  if (id) {
    await prisma.product.delete({ where: { id } }).catch(() => null);
  }
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect("/admin/products");
}

export async function toggleProductActiveAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim().slice(0, 64);
  if (id) {
    const product = await prisma.product.findUnique({ where: { id } });
    if (product) {
      await prisma.product.update({ where: { id }, data: { isActive: !product.isActive } });
    }
  }
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect("/admin/products");
}

export async function saveCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim().slice(0, 64);
  const name = String(formData.get("name") ?? "").trim();
  const nameUr = String(formData.get("nameUr") ?? "").trim() || name;
  const emoji = Array.from(String(formData.get("emoji") ?? "").trim()).slice(0, 4).join("") || "🛍️";
  const description = String(formData.get("description") ?? "").trim().slice(0, 500) || null;
  const sortOrder = Math.max(-9999, Math.min(9999, Math.round(Number(formData.get("sortOrder") ?? 0)) || 0));
  const slugInput = String(formData.get("slug") ?? "").trim().slice(0, 80);

  if (name.length < 2 || name.length > 80) {
    redirect("/admin/categories?error=Name+must+be+2-80+characters");
  }
  if (nameUr.length > 80) {
    redirect("/admin/categories?error=Urdu+name+is+too+long");
  }

  let slug = slugify(slugInput || name);
  const clash = await prisma.category.findUnique({ where: { slug } });
  if (clash && clash.id !== id) slug = `${slug}-${Date.now().toString().slice(-4)}`;

  if (id) {
    await prisma.category.update({
      where: { id },
      data: { name, nameUr, emoji, description, sortOrder, slug },
    });
  } else {
    await prisma.category.create({
      data: { name, nameUr, emoji, description, sortOrder, slug },
    });
  }

  revalidatePath("/admin/categories");
  revalidatePath("/shop");
  revalidatePath("/");
  redirect("/admin/categories");
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim().slice(0, 64);
  if (id) {
    const count = await prisma.product.count({ where: { categoryId: id } });
    if (count > 0) {
      redirect("/admin/categories?error=Category+has+products.+Move+or+delete+them+first.");
    }
    await prisma.category.delete({ where: { id } }).catch(() => null);
  }
  revalidatePath("/admin/categories");
  revalidatePath("/shop");
  redirect("/admin/categories");
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim().slice(0, 64);
  const status = oneOf(formData.get("status"), ORDER_STATUSES);
  const redirectTo = safeNextPath(formData.get("redirectTo")) ?? "/admin/orders";
  const safeRedirect =
    redirectTo === "/admin/orders" || redirectTo === `/admin/orders/${id}` ? redirectTo : "/admin/orders";
  if (id && status) {
    await prisma.order.update({ where: { id }, data: { status } }).catch(() => null);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/account");
  redirect(safeRedirect);
}

export async function decideWholesaleAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId") ?? "").trim().slice(0, 64);
  const decision = oneOf(formData.get("decision"), ["PENDING", "APPROVED", "REJECTED", "NONE"] as const);
  if (userId && decision) {
    await prisma.user
      .update({ where: { id: userId }, data: { wholesaleStatus: decision } })
      .catch(() => null);
  }
  revalidatePath("/admin/wholesale");
  revalidatePath("/admin");
  revalidatePath("/account");
  revalidatePath("/wholesale");
  redirect("/admin/wholesale");
}

export async function saveBranchAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim().slice(0, 64);
  const name = String(formData.get("name") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim().slice(0, 30) || null;
  const hours = String(formData.get("hours") ?? "").trim().slice(0, 100) || null;
  const sortOrder = Math.max(-9999, Math.min(9999, Math.round(Number(formData.get("sortOrder") ?? 0)) || 0));
  const isActive = formData.get("isActive") === "on";

  if (
    name.length < 2 || name.length > 100 ||
    address.length < 3 || address.length > 250 ||
    city.length < 2 || city.length > 80
  ) {
    redirect("/admin/branches?error=Name,+address+and+city+are+required");
  }
  if (phone && !isValidPhone(phone)) {
    redirect("/admin/branches?error=Please+enter+a+valid+phone+number");
  }

  if (id) {
    await prisma.branch.update({
      where: { id },
      data: { name, address, city, phone, hours, sortOrder, isActive },
    });
  } else {
    await prisma.branch.create({
      data: { name, address, city, phone, hours, sortOrder, isActive },
    });
  }

  revalidatePath("/admin/branches");
  revalidatePath("/");
  revalidatePath("/contact");
  redirect("/admin/branches");
}

export async function toggleBranchAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) {
    const branch = await prisma.branch.findUnique({ where: { id } });
    if (branch) {
      await prisma.branch.update({ where: { id }, data: { isActive: !branch.isActive } });
    }
  }
  revalidatePath("/admin/branches");
  redirect("/admin/branches");
}

export async function savePaymentSettingsAction(formData: FormData) {
  await requireAdmin();
  const easypaisaName = String(formData.get("easypaisaName") ?? "").trim();
  const easypaisaPhone = String(formData.get("easypaisaPhone") ?? "").trim();
  const easypaisaEnabled = formData.get("easypaisaEnabled") === "on";
  const jazzcashName = String(formData.get("jazzcashName") ?? "").trim();
  const jazzcashPhone = String(formData.get("jazzcashPhone") ?? "").trim();
  const jazzcashEnabled = formData.get("jazzcashEnabled") === "on";

  if (
    easypaisaName.length > 80 ||
    jazzcashName.length > 80 ||
    (easypaisaPhone && !isValidPhone(easypaisaPhone)) ||
    (jazzcashPhone && !isValidPhone(jazzcashPhone))
  ) {
    redirect("/admin/payments?error=Enter+valid+account+names+and+phone+numbers");
  }
  if ((easypaisaPhone && !easypaisaName) || (jazzcashPhone && !jazzcashName)) {
    redirect("/admin/payments?error=Add+the+account+name+for+each+payment+number");
  }
  if (
    (easypaisaEnabled && (!easypaisaName || !easypaisaPhone)) ||
    (jazzcashEnabled && (!jazzcashName || !jazzcashPhone))
  ) {
    redirect("/admin/payments?error=To+enable+online+payment+enter+the+account+name+and+number");
  }

  await prisma.paymentSettings.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      easypaisaName,
      easypaisaPhone,
      easypaisaEnabled,
      jazzcashName,
      jazzcashPhone,
      jazzcashEnabled,
    },
    update: {
      easypaisaName,
      easypaisaPhone,
      easypaisaEnabled,
      jazzcashName,
      jazzcashPhone,
      jazzcashEnabled,
    },
  });
  revalidatePath("/checkout");
  revalidatePath("/admin/payments");
  redirect("/admin/payments?saved=1");
}

export type AdVideoState = { error?: string };

const AD_VIDEO_BLOB_HOST = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i;

async function removeAdVideoFile(url: string) {
  try {
    if (process.env.BLOB_READ_WRITE_TOKEN && AD_VIDEO_BLOB_HOST.test(url)) {
      const { del } = await import("@vercel/blob");
      await del(url);
      return;
    }
    if (url.startsWith(AD_VIDEO_LOCAL_PREFIX)) {
      const name = url.slice(AD_VIDEO_LOCAL_PREFIX.length);
      if (/^[A-Za-z0-9._-]+$/.test(name)) {
        const { unlink } = await import("node:fs/promises");
        const path = await import("node:path");
        await unlink(path.join(process.cwd(), ".local-uploads", "ads", name));
      }
    }
  } catch {
    // Storage cleanup is best-effort; the database row is still removed.
  }
}

export async function saveAdVideoAction(
  _previous: AdVideoState,
  formData: FormData
): Promise<AdVideoState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim().slice(0, 64);
  const title = String(formData.get("title") ?? "").trim();
  const titleUr = String(formData.get("titleUr") ?? "").trim();
  const videoUrl = String(formData.get("videoUrl") ?? "").trim();
  const linkUrl = String(formData.get("linkUrl") ?? "").trim();
  let ctaLabel = String(formData.get("ctaLabel") ?? "").trim();
  const ctaLabelUr = String(formData.get("ctaLabelUr") ?? "").trim();
  const sortOrder = Math.max(
    -9999,
    Math.min(9999, Math.round(Number(formData.get("sortOrder") ?? 0)) || 0)
  );
  const expiryResult = parseExpiryDateInput(String(formData.get("expiresAt") ?? ""));
  const isActive = formData.get("isActive") === "on";

  if (title.length > 80) return { error: "Title must be 80 characters or fewer." };
  if (titleUr.length > 80) return { error: "Urdu title must be 80 characters or fewer." };
  if (!expiryResult.ok) {
    return { error: "Expiry date must be a valid date between 2000 and 2100." };
  }
  if (!videoUrl) return { error: "Upload a video or enter a direct HTTPS video link." };
  if (!isSafeVideoUrl(videoUrl)) {
    return { error: "Video must be an uploaded file or a direct HTTPS link." };
  }
  if (linkUrl && !isSafeAdLink(linkUrl)) {
    return {
      error: "Button link must start with https:// or be an internal path like /shop.",
    };
  }
  if (linkUrl && !ctaLabel && !ctaLabelUr) {
    if (linkUrl.startsWith("/product/")) {
      ctaLabel = "View product";
    } else {
      return { error: "Add a button label for the link (for example: Shop now)." };
    }
  }
  if (ctaLabel.length > 30 || ctaLabelUr.length > 30) {
    return { error: "Button label must be 30 characters or fewer." };
  }

  const data = {
    title: title || null,
    titleUr: titleUr || null,
    videoUrl,
    linkUrl: linkUrl || null,
    ctaLabel: ctaLabel || null,
    ctaLabelUr: ctaLabelUr || null,
    expiresAt: expiryResult.value,
    sortOrder,
    isActive,
  };

  if (id) {
    const existing = await prisma.adVideo.findUnique({ where: { id } });
    if (!existing) return { error: "This video ad no longer exists." };
    await prisma.adVideo.update({ where: { id }, data });
    if (existing.videoUrl !== videoUrl) {
      const stillUsed = await prisma.adVideo.count({
        where: { videoUrl: existing.videoUrl },
      });
      if (stillUsed === 0) await removeAdVideoFile(existing.videoUrl);
    }
  } else {
    await prisma.adVideo.create({ data });
  }

  revalidatePath("/admin/ads");
  revalidatePath("/");
  redirect("/admin/ads?saved=1");
}

export async function toggleAdVideoAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim().slice(0, 64);
  if (id) {
    const ad = await prisma.adVideo.findUnique({ where: { id } });
    if (ad) {
      await prisma.adVideo.update({ where: { id }, data: { isActive: !ad.isActive } });
    }
  }
  revalidatePath("/admin/ads");
  revalidatePath("/");
  redirect("/admin/ads");
}

export async function deleteAdVideoAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim().slice(0, 64);
  if (id) {
    const ad = await prisma.adVideo.findUnique({ where: { id } });
    if (ad) {
      const deleted = await prisma.adVideo.delete({ where: { id } }).catch(() => null);
      if (deleted) {
        const stillUsed = await prisma.adVideo.count({
          where: { videoUrl: ad.videoUrl },
        });
        if (stillUsed === 0) await removeAdVideoFile(ad.videoUrl);
      }
    }
  }
  revalidatePath("/admin/ads");
  revalidatePath("/");
  redirect("/admin/ads");
}
