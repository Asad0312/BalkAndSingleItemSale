"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { saveProductAction, type ProductState } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

type CategoryOption = { id: string; name: string; emoji: string };

type Row = {
  key: string;
  id?: string;
  label: string;
  sku: string;
  retailPrice: number;
  wholesalePrice: number;
  wholesaleMinQty: number;
  stock: number;
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function discountPercent(retailPrice: number, wholesalePrice: number) {
  if (!Number.isFinite(retailPrice) || retailPrice <= 0) return 0;
  const pct = Math.round((1 - wholesalePrice / retailPrice) * 100);
  return clamp(pct, 0, 100);
}

function wholesaleFromDiscount(retailPrice: number, discountPct: number) {
  const safeRetail = Number.isFinite(retailPrice) ? Math.max(0, retailPrice) : 0;
  const safeDiscount = clamp(Number.isFinite(discountPct) ? discountPct : 0, 0, 100);
  return Math.max(0, Math.round(safeRetail * (100 - safeDiscount) / 100));
}

export type EditableProduct = {
  id: string;
  name: string;
  nameUr: string;
  description: string;
  descriptionUr: string;
  categoryId: string;
  emoji: string;
  imageUrl: string | null;
  discountBadge: string | null;
  isFeatured: boolean;
  isActive: boolean;
  variants: {
    id: string;
    label: string;
    sku: string | null;
    retailPrice: number;
    wholesalePrice: number;
    wholesaleMinQty: number;
    stock: number;
  }[];
};

const emojis = ["🧴", "🌿", "💧", "🫧", "🪔", "🌹", "🍶", "🧪", "🎁", "🕯️", "🧼", "🪷"];

let counter = 0;
function newRow(): Row {
  counter += 1;
  return {
    key: `new-${Date.now()}-${counter}`,
    label: "",
    sku: "",
    retailPrice: 0,
    wholesalePrice: 0,
    wholesaleMinQty: 10,
    stock: 50,
  };
}

function priceLabel(value: number) {
  return Number.isFinite(value) ? value : 0;
}

export function ProductForm({
  categories,
  product,
}: {
  categories: CategoryOption[];
  product?: EditableProduct;
}) {
  const [state, formAction, pending] = useActionState<ProductState, FormData>(saveProductAction, {});
  const [emoji, setEmoji] = useState(product?.emoji ?? "🧴");
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const initialBadge = product?.discountBadge;
  const [badgeMode, setBadgeMode] = useState<"AUTO" | "HIDE" | "CUSTOM">(
    initialBadge == null ? "AUTO" : initialBadge === "" ? "HIDE" : "CUSTOM"
  );
  const [badgeText, setBadgeText] = useState(initialBadge && initialBadge !== "" ? initialBadge : "");
  const discountBadgeValue =
    badgeMode === "AUTO" ? "__AUTO__" : badgeMode === "HIDE" ? "__HIDE__" : badgeText.trim() || "__AUTO__";
  const [rows, setRows] = useState<Row[]>(
    product && product.variants.length > 0
      ? product.variants.map((variant, index) => ({
          key: variant.id || `row-${index}`,
          id: variant.id,
          label: variant.label,
          sku: variant.sku ?? "",
          retailPrice: variant.retailPrice,
          wholesalePrice: variant.wholesalePrice,
          wholesaleMinQty: variant.wholesaleMinQty,
          stock: variant.stock,
        }))
      : [newRow()]
  );

  function updateRow(key: string, patch: Partial<Row>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function removeRow(key: string) {
    setRows((current) => (current.length > 1 ? current.filter((row) => row.key !== key) : current));
  }

  const variantsJson = JSON.stringify(
    rows.map((row) => ({
      id: row.id,
      label: row.label,
      sku: row.sku,
      retailPrice: priceLabel(Number(row.retailPrice)),
      wholesalePrice: priceLabel(Number(row.wholesalePrice)),
      wholesaleMinQty: priceLabel(Number(row.wholesaleMinQty)),
      stock: priceLabel(Number(row.stock)),
    }))
  );

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <input type="hidden" name="variants" value={variantsJson} />
      <input type="hidden" name="emoji" value={emoji} />
      <input type="hidden" name="discountBadge" value={discountBadgeValue} />

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-3xl border border-line bg-paper p-5">
            <h2 className="font-display text-lg font-bold text-ink">Basic details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="product-name">Name (English)</label>
                <input id="product-name" name="name" required defaultValue={product?.name} className="input" placeholder="Royal Oud Fragrance Oil" />
              </div>
              <div>
                <label className="label" htmlFor="product-name-ur">Name (Urdu)</label>
                <input id="product-name-ur" name="nameUr" defaultValue={product?.nameUr} className="input" placeholder="رائل عود خوشبو" dir="rtl" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="product-description">Description (English)</label>
                <textarea id="product-description" name="description" required rows={3} defaultValue={product?.description} className="input resize-none" placeholder="What makes this product worth buying…" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="product-description-ur">Description (Urdu)</label>
                <textarea id="product-description-ur" name="descriptionUr" rows={3} defaultValue={product?.descriptionUr} className="input resize-none" dir="rtl" />
              </div>
              <div>
                <label className="label" htmlFor="product-category">Category</label>
                <select id="product-category" name="categoryId" required defaultValue={product?.categoryId ?? ""} className="input">
                  <option value="" disabled>Choose a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.emoji} {category.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="product-image">Image URL (optional)</label>
                <input type="hidden" name="imageUrl" value={imageUrl} />
                <input id="product-image" value={imageUrl.startsWith("data:") ? "" : imageUrl} onChange={(event) => setImageUrl(event.target.value)} className="input" placeholder="https://…" dir="ltr" />
                <label className="mt-2 block text-[10px] font-semibold text-muted" htmlFor="product-image-file">Or upload an image (JPG, PNG, WebP; max 5 MB)</label>
                <input id="product-image-file" type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full text-xs text-muted file:me-3 file:rounded-lg file:border-0 file:bg-leaf-100 file:px-3 file:py-2 file:font-semibold file:text-forest" disabled={uploading} onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  setUploading(true); setUploadError("");
                  try {
                    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) throw new Error("Choose an image up to 5 MB.");
                    const bitmap = await createImageBitmap(file);
                    const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
                    const canvas = document.createElement("canvas");
                    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
                    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
                    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
                    bitmap.close();
                    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Could not process this image.")), "image/webp", 0.78));
                    if (blob.size > 700 * 1024) throw new Error("This image is too detailed. Please choose a smaller image.");
                    const dataUrl = await new Promise<string>((resolve, reject) => {
                      const reader = new FileReader();
                      reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read this image."));
                      reader.onerror = () => reject(new Error("Could not read this image."));
                      reader.readAsDataURL(blob);
                    });
                    setImageUrl(dataUrl);
                  } catch (error) { setUploadError(error instanceof Error ? error.message : "Image upload failed."); }
                  finally { setUploading(false); event.target.value = ""; }
                }} />
                {uploading && <p className="mt-1 text-[10px] text-muted">Uploading image…</p>}
                {uploadError && <p className="mt-1 text-[10px] text-rose">{uploadError}</p>}
                {imageUrl.startsWith("data:") && <p className="mt-1 text-[10px] font-semibold text-leaf">Image ready — it will save with the product.</p>}
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <p className="text-[10px] text-muted">URL ya upload image istemal karein. Dono blank hon to illustrated tile ayegi.</p>
                  {imageUrl && (
                    <button type="button" onClick={() => setImageUrl("")} className="text-[10px] font-semibold text-rose underline-offset-2 hover:underline">
                      Remove image
                    </button>
                  )}
                </div>
              </div>
              <div className="sm:col-span-2 rounded-2xl border border-line bg-cream/60 p-3">
                <label className="label" htmlFor="product-badge-mode">Product discount badge (upar wala badge)</label>
                <div className="grid gap-2 sm:grid-cols-3">
                  <select
                    id="product-badge-mode"
                    value={badgeMode}
                    onChange={(event) => setBadgeMode(event.target.value as "AUTO" | "HIDE" | "CUSTOM")}
                    className="input h-10 py-2 text-xs"
                  >
                    <option value="AUTO">Auto (discount % se)</option>
                    <option value="HIDE">Hide badge</option>
                    <option value="CUSTOM">Custom text</option>
                  </select>
                  {badgeMode === "CUSTOM" && (
                    <input
                      value={badgeText}
                      onChange={(event) => setBadgeText(event.target.value)}
                      maxLength={40}
                      className="input h-10 py-2 text-xs sm:col-span-2"
                      placeholder="e.g. 15% OFF"
                    />
                  )}
                </div>
                <p className="mt-1.5 text-[10px] text-muted">
                  Auto: savings % khud calculate hoga · Hide: badge remove · Custom: apna text likhein (e.g. 15% OFF).
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="label">Fallback emoji</p>
              <div className="flex flex-wrap gap-1.5">
                {emojis.map((entry) => (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => setEmoji(entry)}
                    className={cn(
                      "grid h-10 w-10 place-items-center rounded-xl border text-lg transition",
                      emoji === entry ? "border-forest bg-leaf-100" : "border-line bg-cream hover:border-leaf/40"
                    )}
                    aria-label={`Use ${entry}`}
                  >
                    {entry}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-5">
              <label className="flex items-center gap-2 text-xs font-semibold text-ink">
                <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="h-4 w-4 accent-[#0a79cb]" />
                Active (visible in shop)
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-ink">
                <input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured ?? false} className="h-4 w-4 accent-[#0a79cb]" />
                Featured on home
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-paper p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">Sizes &amp; pricing</h2>
                <p className="text-[11px] text-muted">Single price, bulk discount % aur trigger qty har size ke liye alag set karein.</p>
              </div>
              <button type="button" onClick={() => setRows((current) => [...current, newRow()])} className="btn-outline text-xs">
                <Plus className="h-4 w-4" /> Add size
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {rows.map((row, index) => (
                <div key={row.key} className="rounded-2xl border border-line bg-cream/60 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Size {index + 1}</p>
                    <button
                      type="button"
                      onClick={() => removeRow(row.key)}
                      disabled={rows.length === 1}
                      className="grid h-7 w-7 place-items-center rounded-full text-muted transition hover:bg-rose-100 hover:text-rose disabled:opacity-30"
                      aria-label="Remove size"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                    <div className="col-span-2 sm:col-span-1">
                      <label className="mb-1 block text-[10px] font-semibold text-muted">Label</label>
                      <input
                        value={row.label}
                        onChange={(event) => updateRow(row.key, { label: event.target.value })}
                        className="input h-9 px-2.5 py-1.5 text-xs"
                        placeholder="100 ml"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-muted">SKU</label>
                      <input
                        value={row.sku}
                        onChange={(event) => updateRow(row.key, { sku: event.target.value })}
                        className="input h-9 px-2.5 py-1.5 text-xs"
                        placeholder="OIL-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-muted">Retail PKR</label>
                      <input
                        type="number"
                        min={0}
                        value={row.retailPrice}
                        onChange={(event) => {
                          const retailPrice = Math.max(0, Number(event.target.value));
                          const pct = discountPercent(row.retailPrice, row.wholesalePrice);
                          updateRow(row.key, {
                            retailPrice,
                            wholesalePrice: wholesaleFromDiscount(retailPrice, pct),
                          });
                        }}
                        className="input h-9 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-muted">Discount % (bulk)</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={discountPercent(row.retailPrice, row.wholesalePrice)}
                        onChange={(event) => {
                          const pct = Number(event.target.value);
                          updateRow(row.key, { wholesalePrice: wholesaleFromDiscount(row.retailPrice, pct) });
                        }}
                        className="input h-9 px-2.5 py-1.5 text-xs"
                        placeholder="e.g. 15"
                      />
                      <p className="mt-1 text-[9px] text-muted">Discount set karein: wholesale auto</p>
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-muted">Wholesale PKR</label>
                      <input
                        type="number"
                        min={0}
                        value={row.wholesalePrice}
                        onChange={(event) => {
                          const wholesalePrice = Math.max(0, Number(event.target.value));
                          const capped = row.retailPrice > 0 ? Math.min(wholesalePrice, row.retailPrice) : wholesalePrice;
                          updateRow(row.key, { wholesalePrice: capped });
                        }}
                        className="input h-9 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-muted">Bulk min qty</label>
                      <input
                        type="number"
                        min={1}
                        value={row.wholesaleMinQty}
                        onChange={(event) => updateRow(row.key, { wholesaleMinQty: Number(event.target.value) })}
                        className="input h-9 px-2.5 py-1.5 text-xs"
                        placeholder="e.g. 6"
                      />
                      <p className="mt-1 text-[9px] text-muted">Is qty par bulk rate lagega</p>
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-muted">Stock</label>
                      <input
                        type="number"
                        min={0}
                        value={row.stock}
                        onChange={(event) => updateRow(row.key, { stock: Number(event.target.value) })}
                        className="input h-9 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-3xl border border-line bg-paper p-5">
            <h2 className="font-display text-lg font-bold text-ink">Publish</h2>
            <p className="mt-1 text-[11px] text-muted">
              {product ? "Changes go live as soon as you save." : "The product appears in the shop immediately."}
            </p>
            {state.error && (
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-rose-100 px-3 py-2 text-xs font-medium text-rose">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
              </p>
            )}
            <button type="submit" disabled={pending} className="btn-primary mt-4 w-full">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {pending ? "Saving…" : product ? "Save changes" : "Create product"}
            </button>
            <Link href="/admin/products" className="btn-outline mt-2 w-full text-xs">
              Cancel
            </Link>
          </section>

          <div className="rounded-3xl border border-line bg-cream p-5 text-[11px] leading-relaxed text-muted">
            <p className="font-bold text-ink">Pricing rules</p>
            <ul className="mt-2 space-y-1.5">
              <li>• Discount % se wholesale price auto calculate hota hai.</li>
              <li>• Retail price tab lagta hai jab tak trigger qty na ho.</li>
              <li>• Trigger qty ya zyada par wholesale price lagta hai.</li>
              <li>• Approved wholesale accounts always get the wholesale price.</li>
              <li>• Stock is shared across all sales channels.</li>
            </ul>
          </div>
        </aside>
      </div>
    </form>
  );
}
