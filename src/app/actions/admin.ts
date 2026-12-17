"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { ORDER_STATUSES } from "@/lib/site";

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
      const label = String(item.label ?? "").trim();
      const rawRetail = Math.round(Number(item.retailPrice));
      const retailPrice = Number.isFinite(rawRetail) ? Math.max(0, rawRetail) : 0;
      const rawWholesale = Math.round(Number(item.wholesalePrice));
      const parsedWholesale = Number.isFinite(rawWholesale) ? Math.max(0, rawWholesale) : 0;
      // Discount is stored as an effective wholesale price; never let it exceed retail.
      const wholesalePrice = retailPrice > 0 ? Math.min(retailPrice, parsedWholesale) : parsedWholesale;
      const rawMinQty = Math.round(Number(item.wholesaleMinQty));
      const wholesaleMinQty = Number.isFinite(rawMinQty) ? Math.max(1, rawMinQty) : 1;
      const rawStock = Math.round(Number(item.stock));
      const stock = Number.isFinite(rawStock) ? Math.max(0, rawStock) : 0;
      return {
        id: typeof item.id === "string" && item.id ? item.id : undefined,
        label,
        sku: String(item.sku ?? "").trim() || undefined,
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

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const nameUr = String(formData.get("nameUr") ?? "").trim() || name;
  const description = String(formData.get("description") ?? "").trim();
  const descriptionUr = String(formData.get("descriptionUr") ?? "").trim() || description;
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? "").trim() || "🧴";
  const imageUrlInput = String(formData.get("imageUrl") ?? "").trim();
  const discountBadge = readDiscountBadge(formData);
  const isFeatured = formData.get("isFeatured") === "on";
  const isActive = formData.get("isActive") === "on";
  const variants = readVariants(formData);

  if (name.length < 2) return { error: "Product name is required." };
  if (!categoryId) return { error: "Please choose a category." };
  if (description.length < 10) return { error: "Description must be at least 10 characters." };
  if (variants.length === 0) return { error: "Add at least one size/variant." };

  let imageUrl: string | null = null;
  if (imageUrlInput) {
    if (imageUrlInput.startsWith("data:image/")) {
      if (imageUrlInput.length > 2_800_000) {
        return { error: "Uploaded image is too large. Please choose a smaller image." };
      }
      imageUrl = imageUrlInput;
    } else if (/^https?:\/\//i.test(imageUrlInput) || imageUrlInput.startsWith("/")) {
      imageUrl = imageUrlInput.slice(0, 2000);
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
  const id = String(formData.get("id") ?? "");
  if (id) {
    await prisma.product.delete({ where: { id } }).catch(() => null);
  }
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect("/admin/products");
}

export async function toggleProductActiveAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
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
  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const nameUr = String(formData.get("nameUr") ?? "").trim() || name;
  const emoji = String(formData.get("emoji") ?? "").trim() || "🛍️";
  const description = String(formData.get("description") ?? "").trim() || null;
  const sortOrder = Math.round(Number(formData.get("sortOrder") ?? 0)) || 0;
  const slugInput = String(formData.get("slug") ?? "").trim();

  if (name.length < 2) {
    redirect("/admin/categories?error=Name+is+required");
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
  const id = String(formData.get("id") ?? "");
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
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const redirectTo = String(formData.get("redirectTo") ?? "/admin/orders");
  if (id && (ORDER_STATUSES as readonly string[]).includes(status)) {
    await prisma.order.update({ where: { id }, data: { status } }).catch(() => null);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/account");
  redirect(redirectTo);
}

export async function decideWholesaleAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (userId && ["PENDING", "APPROVED", "REJECTED", "NONE"].includes(decision)) {
    await prisma.user.update({ where: { id: userId }, data: { wholesaleStatus: decision } }).catch(() => null);
  }
  revalidatePath("/admin/wholesale");
  revalidatePath("/admin");
  revalidatePath("/account");
  revalidatePath("/wholesale");
  redirect("/admin/wholesale");
}

export async function saveBranchAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const hours = String(formData.get("hours") ?? "").trim() || null;
  const sortOrder = Math.round(Number(formData.get("sortOrder") ?? 0)) || 0;
  const isActive = formData.get("isActive") === "on";

  if (name.length < 2 || address.length < 3 || city.length < 2) {
    redirect("/admin/branches?error=Name,+address+and+city+are+required");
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
  const jazzcashName = String(formData.get("jazzcashName") ?? "").trim();
  const jazzcashPhone = String(formData.get("jazzcashPhone") ?? "").trim();

  if ((easypaisaPhone && !easypaisaName) || (jazzcashPhone && !jazzcashName)) {
    redirect("/admin/payments?error=Add+the+account+name+for+each+payment+number");
  }

  await prisma.paymentSettings.upsert({
    where: { id: "default" },
    create: { id: "default", easypaisaName, easypaisaPhone, jazzcashName, jazzcashPhone },
    update: { easypaisaName, easypaisaPhone, jazzcashName, jazzcashPhone },
  });
  revalidatePath("/checkout");
  revalidatePath("/admin/payments");
  redirect("/admin/payments?saved=1");
}
