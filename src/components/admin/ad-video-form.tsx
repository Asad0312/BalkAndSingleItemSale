"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, Film, Loader2, Save, ShoppingBag, UploadCloud, X } from "lucide-react";
import { saveAdVideoAction, type AdVideoState } from "@/app/actions/admin";
import {
  AD_VIDEO_ACCEPT,
  AD_VIDEO_MAX_BYTES,
  AD_VIDEO_MIME_EXTENSIONS,
  isSafeVideoUrl,
  resolveAdVideoMime,
} from "@/lib/ad-video";

export type EditableAdVideo = {
  id: string;
  title: string | null;
  titleUr: string | null;
  videoUrl: string;
  linkUrl: string | null;
  ctaLabel: string | null;
  ctaLabelUr: string | null;
  expiryDate: string;
  isActive: boolean;
  sortOrder: number;
};

export type AdUploadMode = "blob" | "local" | "none";

export type AdProductOption = {
  id: string;
  name: string;
  slug: string;
  emoji: string;
};

export function AdVideoForm({
  ad,
  uploadMode,
  products,
}: {
  ad?: EditableAdVideo;
  uploadMode: AdUploadMode;
  products: AdProductOption[];
}) {
  const [state, formAction, pending] = useActionState<AdVideoState, FormData>(
    saveAdVideoAction,
    {}
  );
  const [videoUrl, setVideoUrl] = useState(ad?.videoUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [linkUrl, setLinkUrl] = useState(ad?.linkUrl ?? "");
  const [ctaLabel, setCtaLabel] = useState(ad?.ctaLabel ?? "");
  const [ctaLabelUr, setCtaLabelUr] = useState(ad?.ctaLabelUr ?? "");
  const [expiryDate, setExpiryDate] = useState(ad?.expiryDate ?? "");

  const error = uploadError || state.error;
  const needsCta = Boolean(linkUrl.trim()) && !ctaLabel.trim() && !ctaLabelUr.trim();
  const previewable = Boolean(videoUrl.trim()) && isSafeVideoUrl(videoUrl.trim());
  const trimmedLink = linkUrl.trim();
  const linkedProduct =
    products.find((product) => trimmedLink === `/product/${product.slug}`) ?? null;

  function handleProductSelect(productId: string) {
    const product = products.find((item) => item.id === productId);
    if (!product) {
      if (trimmedLink.startsWith("/product/")) setLinkUrl("");
      return;
    }
    setLinkUrl(`/product/${product.slug}`);
    if (!ctaLabel.trim() && !ctaLabelUr.trim()) setCtaLabel("View product");
  }

  async function blobTokenErrorDetail(mime: string) {
    try {
      const response = await fetch("/api/admin/ads/upload", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: "blob.generate-client-token",
          payload: {
            pathname: `ads/${Date.now()}-check.${AD_VIDEO_MIME_EXTENSIONS[mime] ?? "mp4"}`,
            clientPayload: null,
            multipart: false,
          },
        }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok && typeof data?.error === "string") return data.error;
    } catch {
      // Ignore diagnostic failure and fall back to the original error.
    }
    return null;
  }

  async function handleFile(file: File) {
    setUploadError("");
    const mime = resolveAdVideoMime(file.name, file.type);
    if (!mime) {
      setUploadError("Choose an MP4, WebM, MOV or OGV video file.");
      return;
    }
    if (file.size <= 0 || file.size > AD_VIDEO_MAX_BYTES) {
      setUploadError("Video must be 100 MB or smaller.");
      return;
    }
    if (uploadMode === "none") {
      setUploadError(
        "Video upload is not configured on this deployment. Connect a Vercel Blob store or paste a direct HTTPS video link instead."
      );
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      if (uploadMode === "blob") {
        const { upload } = await import("@vercel/blob/client");
        const ext = AD_VIDEO_MIME_EXTENSIONS[mime] ?? "mp4";
        const pathname = `ads/${Date.now()}-${crypto.randomUUID()}.${ext}`;
        const blob = await upload(pathname, file, {
          access: "public",
          handleUploadUrl: "/api/admin/ads/upload",
          contentType: mime,
          onUploadProgress: ({ percentage }) =>
            setProgress(Math.max(0, Math.min(100, Math.round(percentage)))),
        });
        setProgress(100);
        setVideoUrl(blob.url);
      } else {
        const body = new FormData();
        body.append("file", file);
        const response = await fetch("/api/admin/ads/local-upload", {
          method: "POST",
          body,
        });
        const data = (await response.json().catch(() => ({}))) as {
          url?: string;
          error?: string;
        };
        if (!response.ok || typeof data.url !== "string") {
          throw new Error(data.error ?? "Video upload failed.");
        }
        setProgress(100);
        setVideoUrl(data.url);
      }
    } catch (uploadFailure) {
      let message = uploadFailure instanceof Error ? uploadFailure.message : "Video upload failed.";
      if (uploadMode === "blob" && /client token/i.test(message)) {
        const detail = await blobTokenErrorDetail(mime);
        if (detail) message = detail;
      }
      setUploadError(message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-line bg-paper p-5">
      <input type="hidden" name="id" value={ad?.id ?? ""} />
      <div className="flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-leaf-100 text-forest">
          <Film className="h-4 w-4" />
        </span>
        <div>
          <h2 className="font-display text-lg font-bold text-ink">
            {ad ? "Edit video ad" : "New video ad"}
          </h2>
          <p className="text-[11px] text-muted">
            {ad ? "Changes homepage par turant update honge." : "Homepage par show karne ke liye video add karein."}
          </p>
        </div>
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-xl bg-rose-100 px-3 py-2 text-xs font-semibold text-rose">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
        </p>
      )}

      <div>
        <label className="label" htmlFor="ad-video-file">
          Upload video
        </label>
        <input
          id="ad-video-file"
          type="file"
          accept={AD_VIDEO_ACCEPT}
          disabled={uploading || uploadMode === "none"}
          className="block w-full text-xs text-muted file:me-3 file:rounded-lg file:border-0 file:bg-leaf-100 file:px-3 file:py-2 file:font-semibold file:text-forest disabled:opacity-60"
          onChange={async (event) => {
            const input = event.currentTarget;
            const file = input.files?.[0];
            if (file) await handleFile(file);
            input.value = "";
          }}
        />
        <p className="mt-1 text-[10px] text-muted">
          {uploadMode === "none"
            ? "File upload ke liye Vercel Blob store connect karein (BLOB_READ_WRITE_TOKEN). Neeche direct video link bhi de sakte hain."
            : "MP4, WebM, MOV ya OGV · max 100 MB. Video browser se seedha storage par jati hai."}
        </p>
        {uploading && (
          <div className="mt-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-cream">
              <div
                className="h-full rounded-full bg-leaf transition-all"
                style={{ width: `${Math.max(8, progress)}%` }}
              />
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-[10px] font-semibold text-muted">
              <Loader2 className="h-3 w-3 animate-spin" />
              {progress > 0 ? `Uploading… ${progress}%` : "Uploading…"}
            </p>
          </div>
        )}
      </div>

      <div>
        <label className="label" htmlFor="ad-video-url">
          Video URL
        </label>
        <input
          id="ad-video-url"
          name="videoUrl"
          value={videoUrl}
          onChange={(event) => setVideoUrl(event.target.value)}
          required
          maxLength={2000}
          className="input"
          placeholder="https://…/ad.mp4"
          dir="ltr"
        />
        <p className="mt-1 text-[10px] text-muted">
          Upload ke baad URL khud bhar jata hai. Ya koi direct HTTPS video link paste karein.
        </p>
      </div>

      {previewable && (
        <div className="relative overflow-hidden rounded-2xl bg-black">
          <video
            key={videoUrl}
            src={videoUrl}
            controls
            muted
            playsInline
            preload="metadata"
            className="aspect-video max-h-64 w-full object-contain"
          />
          <button
            type="button"
            onClick={() => setVideoUrl("")}
            className="absolute end-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur transition hover:bg-black/80"
            aria-label="Remove video"
          >
            <X className="h-3 w-3" /> Remove
          </button>
        </div>
      )}

      <div className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="ad-title">
            Title (English, optional)
          </label>
          <input
            id="ad-title"
            name="title"
            maxLength={80}
            defaultValue={ad?.title ?? ""}
            className="input"
            placeholder="Eid sale — 20% off"
          />
        </div>
        <div>
          <label className="label" htmlFor="ad-title-ur">
            Title (Urdu, optional)
          </label>
          <input
            id="ad-title-ur"
            name="titleUr"
            maxLength={80}
            defaultValue={ad?.titleUr ?? ""}
            className="input"
            placeholder="عید سیل — 20% رعایت"
            dir="rtl"
          />
        </div>
        <div className="rounded-2xl border border-forest/20 bg-leaf-100/60 p-3 sm:col-span-2">
          <div className="flex items-start gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-forest shadow-sm">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <label className="label" htmlFor="ad-product">
                Link to a product (recommended)
              </label>
              <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                Jis product ki ad hai use select karein. Showcase par ad par click karne se ye
                product <strong className="font-semibold text-deep">new tab</strong> mein khulega.
              </p>
            </div>
          </div>

          <select
            id="ad-product"
            value={linkedProduct?.id ?? ""}
            onChange={(event) => handleProductSelect(event.target.value)}
            className="input mt-2.5 bg-white"
            disabled={products.length === 0}
          >
            <option value="">
              {products.length === 0 ? "No active products available" : "Select a product…"}
            </option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.emoji} {product.name}
              </option>
            ))}
          </select>

          {linkedProduct ? (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-forest/15 bg-white px-3 py-2">
              <span className="flex min-w-0 items-center gap-2 text-xs font-bold text-ink">
                <span aria-hidden>{linkedProduct.emoji}</span>
                <span className="truncate">{linkedProduct.name}</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-saffron-100 px-2.5 py-1 text-[10px] font-bold text-deep">
                Opens in new tab <ArrowUpRight className="h-3 w-3" />
              </span>
            </div>
          ) : (
            <p className="mt-2 text-[10px] text-muted">
              Product select karte hi link neeche khud bhar jata hai aur button label “View product”
              set ho jata hai.
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="ad-link">
            Button / product link (optional)
          </label>
          <input
            id="ad-link"
            name="linkUrl"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            maxLength={500}
            className="input"
            placeholder="https://… or /product/product-slug"
            dir="ltr"
          />
          <p className="mt-1 text-[10px] text-muted">
            Product select karne par link khud set hota hai. Aap custom link (https://… ya /shop)
            bhi likh sakte hain — click karne par link new tab mein khulega.
          </p>
        </div>
        <div>
          <label className="label" htmlFor="ad-cta">
            Button label (English)
          </label>
          <input
            id="ad-cta"
            name="ctaLabel"
            value={ctaLabel}
            onChange={(event) => setCtaLabel(event.target.value)}
            maxLength={30}
            className="input"
            placeholder="Shop now"
          />
        </div>
        <div>
          <label className="label" htmlFor="ad-cta-ur">
            Button label (Urdu)
          </label>
          <input
            id="ad-cta-ur"
            name="ctaLabelUr"
            value={ctaLabelUr}
            onChange={(event) => setCtaLabelUr(event.target.value)}
            maxLength={30}
            className="input"
            placeholder="ابھی خریدیں"
            dir="rtl"
          />
        </div>
        {needsCta && (
          <p className="sm:col-span-2 rounded-xl bg-saffron-100 px-3 py-2 text-[11px] font-semibold text-forest">
            Link add kiya hai to button label bhi likhein.
          </p>
        )}
        <div className="sm:col-span-2">
          <label className="label" htmlFor="ad-expiry">
            Expiry date (optional)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              id="ad-expiry"
              name="expiresAt"
              type="date"
              value={expiryDate}
              onChange={(event) => setExpiryDate(event.target.value)}
              min="2000-01-01"
              max="2100-12-31"
              className="input max-w-full sm:w-auto"
            />
            {expiryDate && (
              <button
                type="button"
                onClick={() => setExpiryDate("")}
                className="rounded-full border border-line px-3 py-1.5 text-[11px] font-bold text-muted transition hover:bg-cream hover:text-ink"
              >
                Clear (no expiry)
              </button>
            )}
          </div>
          <p className="mt-1 text-[10px] text-muted">
            Is date ke end tak video homepage par dikhegi (Pakistan time). Date guzarne ke baad video
            khud hide ho jayegi — dobara live karne ke liye nayi date set karein. Khali chhodne par
            expiry nahi hogi.
          </p>
        </div>
        <div>
          <label className="label" htmlFor="ad-sort">
            Sort order
          </label>
          <input
            id="ad-sort"
            name="sortOrder"
            type="number"
            min={-9999}
            max={9999}
            defaultValue={ad?.sortOrder ?? 0}
            className="input"
          />
          <p className="mt-1 text-[10px] text-muted">Chhota number pehle chalega.</p>
        </div>
        <div className="flex items-end pb-1">
          <label className="flex items-center gap-2 text-xs font-semibold text-ink">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={ad?.isActive ?? true}
              className="h-4 w-4 accent-[#2c388c]"
            />
            Active (homepage par show karein)
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <button
          type="submit"
          disabled={pending || uploading}
          className="btn-primary flex-1 text-xs disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : ad ? <Save className="h-4 w-4" /> : <UploadCloud className="h-4 w-4" />}
          {ad ? "Save changes" : "Add video ad"}
        </button>
        {ad && (
          <Link href="/admin/ads" className="btn-outline text-xs">
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}
