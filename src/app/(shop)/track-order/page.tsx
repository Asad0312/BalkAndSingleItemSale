import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Package,
  Search,
  Truck,
} from "lucide-react";
import { HOME_DELIVERY_LABEL, STATUS_STYLES } from "@/lib/site";
import { statusLabel, t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRs } from "@/lib/pricing";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Track order" };

function digits(value: string) {
  return value.replace(/\D/g, "");
}

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const locale = await getLocale();
  const orderNo = typeof sp.orderNo === "string" ? sp.orderNo.trim() : "";
  const phone = typeof sp.phone === "string" ? sp.phone.trim() : "";

  const searched = Boolean(orderNo);

  const found = orderNo
    ? await prisma.order.findUnique({
        where: { orderNo },
        include: { items: true },
      })
    : null;

  const phoneDigits = digits(phone);
  const stored = found
    ? await prisma.order.findUnique({
        where: { id: found.id },
        select: { userId: true, phone: true },
      })
    : null;
  const user = phoneDigits.length >= 7 ? null : await getCurrentUser();
  const isOwner = Boolean(user && stored?.userId && stored.userId === user.id);
  const isAdmin = user?.role === "ADMIN";
  const phoneMatches =
    phoneDigits.length >= 7 && Boolean(stored && digits(stored.phone).endsWith(phoneDigits.slice(-10)));
  const order = found && (phoneMatches || isOwner || isAdmin) ? found : null;

  const isDelivery = order?.pickupBranch === HOME_DELIVERY_LABEL;
  const deliveryAddress = order
    ? `${order.address}${order.city ? `, ${order.city}` : ""}`.replace(/^,\s*/, "")
    : "";

  return (
    <div className="container-x py-10 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-forest text-saffron">
            <Truck className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold text-ink sm:text-4xl">{t(locale, "trackTitle")}</h1>
          <p className="mt-2 text-sm text-muted">{t(locale, "trackSubtitle")}</p>
        </div>

        <form className="mt-7 rounded-3xl border border-line bg-paper p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="track-order-no">{t(locale, "trackOrderNo")}</label>
              <input
                id="track-order-no"
                name="orderNo"
                defaultValue={orderNo}
                placeholder="BLK-2026-XXXX"
                className="input"
                dir="ltr"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="track-phone">{t(locale, "trackPhone")}</label>
              <input
                id="track-phone"
                name="phone"
                defaultValue={phone}
                placeholder={t(locale, "phonePlaceholder")}
                className="input"
                dir="ltr"
                inputMode="tel"
                required
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-muted">{t(locale, "trackHelp")}</p>
            <button type="submit" className="btn-primary text-xs">
              <Search className="h-4 w-4" /> {t(locale, "trackBtn")}
            </button>
          </div>
        </form>

        {searched && !order && (
          <div className="mt-6 rounded-3xl border border-dashed border-line bg-paper/70 p-8 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-rose-100 text-rose">
              <Search className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">{t(locale, "trackNotFound")}</p>
            <p className="mt-1 text-xs text-muted">{t(locale, "trackHelp")}</p>
          </div>
        )}

        {order && (
          <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-paper shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-cream px-5 py-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{t(locale, "orderNumber")}</p>
                <p className="font-display text-lg font-bold text-ink" dir="ltr">{order.orderNo}</p>
              </div>
              <span className={cn("badge", STATUS_STYLES[order.status] ?? "bg-sand text-ink")}>
                {statusLabel(locale, order.status)}
              </span>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <div className="rounded-2xl bg-cream p-4">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
                  <MapPin className="h-3.5 w-3.5 text-leaf" /> {isDelivery ? t(locale, "deliveryAddress") : t(locale, "pickupBranch")}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-ink">{isDelivery ? deliveryAddress : order.pickupBranch}</p>
                {!isDelivery && (order.address || order.city) && <p className="mt-1 text-xs text-muted">{order.address}{order.address ? ", " : ""}{order.city}</p>}
                {isDelivery && <p className="mt-1 text-xs text-muted">{t(locale, "homeDelivery")}</p>}
              </div>
              <div className="rounded-2xl bg-cream p-4">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
                  <CheckCircle2 className="h-3.5 w-3.5 text-leaf" /> {t(locale, "orderDate")}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-ink">{formatDateTime(order.createdAt)}</p>
              </div>
            </div>

            <div className="divide-y divide-line border-t border-line">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <span className="min-w-0 truncate text-ink">
                    {item.name} <span className="text-[11px] text-muted">· {item.variantLabel} × {item.qty}</span>
                  </span>
                  <span className="shrink-0 font-semibold text-ink">{formatRs(item.lineTotal)}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-cream px-5 py-4">
              <div className="flex items-center gap-1.5 text-[11px] text-muted">
                <Package className="h-4 w-4 text-leaf" /> {order.items.length} {t(locale, "items")}
              </div>
              <p className="font-display text-lg font-bold text-ink">{formatRs(order.total)}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
              <Link href={`/order/${order.orderNo}?phone=${encodeURIComponent(order.phone)}`} className="text-xs font-bold text-forest hover:underline">
                {t(locale, "viewReceipt")}
              </Link>
              <Link href="/shop" className="btn-outline text-xs">
                {t(locale, "backToShop")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
