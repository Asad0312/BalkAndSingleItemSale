import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Truck,
} from "lucide-react";
import { PrintButton } from "@/components/shop/print-button";
import { getCurrentUser } from "@/lib/auth";
import { HOME_DELIVERY_LABEL, STATUS_STYLES, whatsappLink } from "@/lib/site";
import { statusLabel, t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { prisma } from "@/lib/prisma";
import { formatRs } from "@/lib/pricing";
import { cn, formatDateTime } from "@/lib/utils";
import { digitsOnly } from "@/lib/validation";

export const metadata: Metadata = { title: "Order details" };

const TIMELINE = ["PENDING", "CONFIRMED", "READY", "COMPLETED"] as const;

function paymentMethodLabel(method: string) {
  if (method === "EASYPAISA") return "EasyPaisa";
  if (method === "JAZZCASH") return "JazzCash";
  return "Cash";
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNo: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { orderNo } = await params;
  const sp = await searchParams;
  const [locale, order, user] = await Promise.all([
    getLocale(),
    prisma.order.findUnique({
      where: { orderNo },
      include: { items: true },
    }),
    getCurrentUser(),
  ]);

  if (!order) notFound();

  const phoneParam = typeof sp.phone === "string" ? digitsOnly(sp.phone) : "";
  const phoneMatches =
    phoneParam.length >= 7 && digitsOnly(order.phone).endsWith(phoneParam.slice(-10));
  const canView = user?.role === "ADMIN" || (user && order.userId === user.id) || phoneMatches;
  if (!canView) {
    redirect(`/track-order?orderNo=${encodeURIComponent(orderNo)}`);
  }

  const activeIndex = TIMELINE.indexOf(order.status as (typeof TIMELINE)[number]);
  const cancelled = order.status === "CANCELLED";
  const totalWholesale = order.items.filter((item) => item.priceType === "WHOLESALE").length;
  const isDelivery = order.pickupBranch === HOME_DELIVERY_LABEL;
  const deliveryAddress = `${order.address}${order.city ? `, ${order.city}` : ""}`.replace(/^,\s*/, "");

  return (
    <div className="container-x py-8 lg:py-12">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-[2rem] border border-line bg-paper p-6 shadow-card sm:p-8 print:border-0 print:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="badge bg-leaf-100 text-forest">
                <CheckCircle2 className="h-3.5 w-3.5" /> {t(locale, "successTitle")}
              </span>
              <h1 className="mt-3 font-display text-2xl font-bold text-ink sm:text-3xl">
                {t(locale, "orderNumber")}: <span dir="ltr">{order.orderNo}</span>
              </h1>
              <p className="mt-2 text-sm text-muted">{t(locale, "successText")}</p>
            </div>
            <div className="text-end">
              <p className="text-[11px] uppercase tracking-wider text-muted">{t(locale, "orderDate")}</p>
              <p className="text-sm font-semibold text-ink">{formatDateTime(order.createdAt)}</p>
              <span
                className={cn(
                  "badge mt-2",
                  STATUS_STYLES[order.status] ?? "bg-sand text-ink ring-line"
                )}
              >
                {statusLabel(locale, order.status)}
              </span>
            </div>
          </div>

          {!cancelled && (
            <div className="mt-7 rounded-2xl border border-line bg-cream p-4">
              <div className="grid grid-cols-4 gap-2">
                {TIMELINE.map((status, index) => {
                  const done = index <= activeIndex;
                  return (
                    <div key={status} className="relative flex flex-col items-center text-center">
                      {index > 0 && (
                        <span
                          className={cn(
                            "absolute end-1/2 top-4 h-0.5 w-full -z-0",
                            index <= activeIndex ? "bg-leaf" : "bg-line"
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          "relative z-10 grid h-8 w-8 place-items-center rounded-full border-2",
                          done ? "border-leaf bg-leaf text-cream" : "border-line bg-paper text-muted"
                        )}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                      </span>
                      <span className={cn("mt-2 text-[10px] font-semibold leading-tight", done ? "text-forest" : "text-muted")}>
                        {statusLabel(locale, status)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted">
                <Clock className="h-3.5 w-3.5" /> {order.status === "READY" ? t(locale, "statusReady") : t(locale, "orderHelp")}
              </p>
            </div>
          )}

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-cream p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                <MapPin className="h-3.5 w-3.5 text-leaf" /> {isDelivery ? t(locale, "deliveryAddress") : t(locale, "pickupBranch")}
              </p>
              <p className="mt-2 text-sm font-semibold text-ink">{isDelivery ? deliveryAddress : order.pickupBranch}</p>
              {!isDelivery && (order.address || order.city) && <p className="mt-1 text-xs text-muted">{order.address}{order.address ? ", " : ""}{order.city}</p>}
              <p className="mt-1 text-xs text-muted">
                {isDelivery
                  ? `${t(locale, "homeDelivery")} · ${order.paymentMethod === "CASH" ? t(locale, "cashOnDelivery") : paymentMethodLabel(order.paymentMethod)}`
                  : order.paymentMethod === "CASH"
                    ? t(locale, "payAtPickup")
                    : paymentMethodLabel(order.paymentMethod)}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-cream p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                <Phone className="h-3.5 w-3.5 text-leaf" /> {t(locale, "contactDetails")}
              </p>
              <p className="mt-2 text-sm font-semibold text-ink">{order.customerName}</p>
              <p className="mt-1 text-xs text-muted" dir="ltr">{order.phone}</p>
            </div>
            <div className="rounded-2xl border border-line bg-cream p-4 sm:col-span-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{t(locale, "paymentInfo")}</p>
              <p className="mt-2 text-sm font-semibold text-ink">{paymentMethodLabel(order.paymentMethod)}</p>
              {order.paymentReference && <p className="mt-1 text-xs text-muted">Transaction ID: {order.paymentReference}</p>}
              {order.paymentMethod !== "CASH" && <p className="mt-1 text-xs text-muted">Payment confirmation is pending store verification.</p>}
            </div>
          </div>

          <div className="mt-6">
            <h2 className="font-display text-lg font-bold text-ink">{t(locale, "orderItems")}</h2>
            <div className="mt-3 divide-y divide-line rounded-2xl border border-line print:rounded-none">
              {order.items.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                    <p className="text-[11px] text-muted">
                      {item.variantLabel} · {item.qty} × {formatRs(item.unitPrice)}
                      {item.priceType === "WHOLESALE" && (
                        <span className="ms-1 font-bold text-leaf">· {t(locale, "wholesale")}</span>
                      )}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-ink">{formatRs(item.lineTotal)}</p>
                </div>
              ))}
            </div>

            <dl className="mt-4 ms-auto max-w-xs space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">{t(locale, "subtotal")}</dt>
                <dd className="font-semibold text-ink">{formatRs(order.subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">{isDelivery ? t(locale, "deliveryInfo") : t(locale, "pickupInfo")}</dt>
                <dd className="font-semibold text-leaf">{isDelivery ? t(locale, "confirmOnWhatsApp") : t(locale, "free")}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-line pt-2">
                <dt className="font-bold text-ink">{t(locale, "total")}</dt>
                <dd className="font-display text-xl font-bold text-ink">{formatRs(order.total)}</dd>
              </div>
            </dl>
            {totalWholesale > 0 && (
              <p className="mt-2 text-end text-[11px] font-semibold text-leaf">
                {totalWholesale} {t(locale, "items")} · {t(locale, "wholesaleApplied")}
              </p>
            )}
          </div>

          {order.note && (
            <div className="mt-5 rounded-2xl bg-saffron-100/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-forest">{t(locale, "orderNote")}</p>
              <p className="mt-1 text-sm text-ink/80">{order.note}</p>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3 print:hidden">
            <Link href="/shop" className="btn-primary text-xs">
              {t(locale, "backToShop")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link href={`/track-order?orderNo=${order.orderNo}&phone=${order.phone}`} className="btn-outline text-xs">
              <Truck className="h-4 w-4" /> {t(locale, "trackOrderCta")}
            </Link>
            <PrintButton />
            <a
              href={whatsappLink(`Salam! About my order ${order.orderNo} —`)}
              target="_blank"
              rel="noreferrer"
              className="ms-auto inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-line bg-cream px-4 py-3 text-[11px] text-muted">
            <Package className="h-4 w-4 text-leaf" /> {t(locale, "orderPlacedHelp")}
          </div>
        </div>
      </div>
    </div>
  );
}
