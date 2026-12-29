import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clapperboard,
  Eye,
  EyeOff,
  Info,
  Pencil,
  Trash2,
} from "lucide-react";
import { AdVideoForm, type AdUploadMode } from "@/components/admin/ad-video-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import {
  deleteAdVideoAction,
  toggleAdVideoAction,
} from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  expiryDateToInput,
  formatAdExpiryDate,
  isAdExpired,
} from "@/lib/ad-video";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Admin video ads" };

export default async function AdminAdsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const editId = typeof sp.edit === "string" ? sp.edit.trim().slice(0, 64) : "";
  const saved = sp.saved === "1";

  const [ads, editing, products] = await Promise.all([
    prisma.adVideo.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    editId ? prisma.adVideo.findUnique({ where: { id: editId } }) : Promise.resolve(null),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, emoji: true },
    }),
  ]);

  const uploadMode: AdUploadMode = process.env.BLOB_READ_WRITE_TOKEN
    ? "blob"
    : process.env.NODE_ENV !== "production"
      ? "local"
      : "none";
  const now = new Date();

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">Marketing</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">Homepage video ads</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Video upload karein ya direct HTTPS video link dein. Active videos homepage aur standalone
          showcase dono par stylish promo cards ki tarah show hoti hain. Har ad ko kisi product se
          link karein — ad par click karne se wo product new tab mein khulega. Expiry date set karne
          par date guzarne ke baad video khud hide ho jati hai; date barha kar usse wapas live kar
          sakte hain.
        </p>
      </div>

      {saved && (
        <p className="flex items-center gap-2 rounded-2xl bg-leaf-100 px-4 py-3 text-xs font-semibold text-forest">
          <CheckCircle2 className="h-4 w-4" /> Video ad saved.
        </p>
      )}

      <p
        className={cn(
          "flex items-start gap-2 rounded-2xl border px-4 py-3 text-xs font-medium",
          uploadMode === "none"
            ? "border-saffron/40 bg-saffron-100/70 text-ink"
            : "border-line bg-paper text-muted"
        )}
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
        {uploadMode === "blob" && (
          <span>Video uploads are connected to Vercel Blob — files up to 100 MB upload directly from the browser.</span>
        )}
        {uploadMode === "local" && (
          <span>
            Local development mode: uploaded videos are saved in the local project folder. Production
            uploads need a Vercel Blob store (BLOB_READ_WRITE_TOKEN); otherwise use a direct HTTPS video link.
          </span>
        )}
        {uploadMode === "none" && (
          <span>
            Video file upload needs a Vercel Blob store (set <span className="font-mono">BLOB_READ_WRITE_TOKEN</span> on
            Vercel). You can still paste a direct HTTPS video URL (MP4/WebM) below.
          </span>
        )}
      </p>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr] xl:items-start">
        <div className="space-y-4">
          {ads.length === 0 && (
            <div className="rounded-3xl border border-dashed border-line bg-paper p-10 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-leaf-100 text-forest">
                <Clapperboard className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-xl font-bold text-ink">No video ads yet</h2>
              <p className="mt-1 text-sm text-muted">
                Right side wale form se pehla video upload karein — save hone par homepage par show hoga.
              </p>
            </div>
          )}

          {ads.map((ad) => {
            const expired = isAdExpired(ad.expiresAt, now);
            const live = ad.isActive && !expired;
            return (
            <article key={ad.id} className="overflow-hidden rounded-3xl border border-line bg-paper">
              <div className="relative bg-black">
                <video
                  src={ad.videoUrl}
                  controls
                  muted
                  playsInline
                  preload="metadata"
                  className="mx-auto aspect-video max-h-80 w-full object-contain"
                />
                <span
                  className={cn(
                    "badge absolute start-3 top-3",
                    live
                      ? "bg-leaf-100 text-forest"
                      : ad.isActive && expired
                        ? "bg-saffron-100 text-forest"
                        : "bg-sand text-muted"
                  )}
                >
                  {live ? "Active on homepage" : ad.isActive && expired ? "Expired — hidden" : "Hidden"}
                </span>
              </div>
              <div className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-lg font-bold text-ink">
                      {ad.title || "Untitled video ad"}
                    </h2>
                    {ad.titleUr && (
                      <p className="mt-0.5 truncate text-xs text-muted" dir="rtl">
                        {ad.titleUr}
                      </p>
                    )}
                  </div>
                  <span className="chip bg-cream">Sort #{ad.sortOrder}</span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
                  <span>Added {formatDateTime(ad.createdAt)}</span>
                  <span className={cn(expired && "font-semibold text-rose")}>
                    {ad.expiresAt
                      ? `${expired ? "Expired" : "Expires"} ${formatAdExpiryDate(ad.expiresAt)}`
                      : "No expiry"}
                  </span>
                  {ad.linkUrl && (
                    <span className="max-w-full truncate">
                      Link: <span className="font-mono" dir="ltr">{ad.linkUrl}</span>
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                  <Link
                    href={`/admin/ads?edit=${ad.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[11px] font-bold text-ink transition hover:bg-cream"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </Link>
                  <form action={toggleAdVideoAction}>
                    <input type="hidden" name="id" value={ad.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[11px] font-bold text-ink transition hover:bg-cream"
                    >
                      {ad.isActive ? (
                        <>
                          <EyeOff className="h-3 w-3" /> Hide
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" /> Show
                        </>
                      )}
                    </button>
                  </form>
                  <form action={deleteAdVideoAction} className="ms-auto">
                    <input type="hidden" name="id" value={ad.id} />
                    <ConfirmButton
                      message="Delete this video ad? It will be removed from the homepage."
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose/30 px-3 py-1.5 text-[11px] font-bold text-rose transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </ConfirmButton>
                  </form>
                </div>
              </div>
            </article>
            );
          })}
        </div>

        <aside className="xl:sticky xl:top-6">
          <AdVideoForm
            key={editing?.id ?? "new"}
            ad={
              editing
                ? {
                    id: editing.id,
                    title: editing.title,
                    titleUr: editing.titleUr,
                    videoUrl: editing.videoUrl,
                    linkUrl: editing.linkUrl,
                    ctaLabel: editing.ctaLabel,
                    ctaLabelUr: editing.ctaLabelUr,
                    expiryDate: expiryDateToInput(editing.expiresAt),
                    isActive: editing.isActive,
                    sortOrder: editing.sortOrder,
                  }
                : undefined
            }
            uploadMode={uploadMode}
            products={products}
          />
        </aside>
      </div>
    </div>
  );
}
