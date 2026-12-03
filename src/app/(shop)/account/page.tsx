import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Clock,
  LogOut,
  Mail,
  Package,
  Phone,
  ShoppingBag,
  Sparkles,
  User as UserIcon,
  XCircle,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { requireUser } from "@/lib/auth";
import { statusLabel, t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { formatRs } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { STATUS_STYLES } from "@/lib/site";
import { cn, formatDate, initials } from "@/lib/utils";

export const metadata = { title: "My account" };

const statusTone: Record<string, string> = {
  NONE: "bg-sand text-ink",
  PENDING: "bg-saffron-100 text-forest ring-saffron/40",
  APPROVED: "bg-leaf-100 text-forest ring-leaf/30",
  REJECTED: "bg-rose-100 text-rose ring-rose/30",
};

const statusKey: Record<string, "statusNone" | "wholesalePendingLabel" | "wholesaleApprovedLabel" | "wholesaleRejectedLabel"> = {
  NONE: "statusNone",
  PENDING: "wholesalePendingLabel",
  APPROVED: "wholesaleApprovedLabel",
  REJECTED: "wholesaleRejectedLabel",
};

export default async function AccountPage() {
  const locale = await getLocale();
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: { select: { qty: true } } },
    orderBy: { createdAt: "desc" },
  });

  const totalSpent = orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce((sum, order) => sum + order.total, 0);
  const totalItems = orders.reduce(
    (sum, order) => sum + order.items.reduce((lineSum, item) => lineSum + item.qty, 0),
    0
  );

  const status = user.wholesaleStatus;

  return (
    <div className="container-x py-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-3xl bg-forest font-display text-xl font-bold text-saffron">
            {initials(user.name)}
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">{t(locale, "account")}</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-ink">{user.name}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {user.email}</span>
              {user.phone && <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {user.phone}</span>}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {user.role === "ADMIN" && (
            <Link href="/admin" className="btn-outline text-xs">
              <Sparkles className="h-4 w-4" /> Admin panel
            </Link>
          )}
          <form action={logoutAction}>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-rose transition hover:bg-rose-100">
              <LogOut className="h-4 w-4" /> {t(locale, "logoutBtn")}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: ShoppingBag, label: t(locale, "orderCount"), value: String(orders.length) },
          { icon: Package, label: t(locale, "items"), value: String(totalItems) },
          { icon: BadgeCheck, label: t(locale, "totalSpent"), value: formatRs(totalSpent) },
          { icon: Clock, label: t(locale, "memberSince"), value: formatDate(user.createdAt) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-line bg-paper p-4">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-leaf-100 text-forest">
              <stat.icon className="h-4 w-4" />
            </span>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-muted">{stat.label}</p>
            <p className="mt-0.5 font-display text-lg font-bold text-ink">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_0.7fr]">
        <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-ink">{t(locale, "myOrders")}</h2>
            <Link href="/shop" className="text-xs font-bold text-forest hover:underline">{t(locale, "shopNow")}</Link>
          </div>

          {orders.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-line bg-cream/60 p-8 text-center">
              <ShoppingBag className="mx-auto h-8 w-8 text-muted" />
              <p className="mt-3 text-sm font-semibold text-ink">{t(locale, "noOrders")}</p>
              <p className="mt-1 text-xs text-muted">{t(locale, "noOrdersText")}</p>
              <Link href="/shop" className="btn-primary mt-4 text-xs">
                {t(locale, "shopNow")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {orders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/order/${order.orderNo}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-cream/60 p-4 transition hover:border-leaf/40 hover:bg-cream"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-ink" dir="ltr">{order.orderNo}</p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {formatDate(order.createdAt)} · {order.items.reduce((sum, item) => sum + item.qty, 0)} {t(locale, "items")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={cn("badge", STATUS_STYLES[order.status] ?? "bg-sand text-ink")}>
                        {statusLabel(locale, order.status)}
                      </span>
                      <span className="text-sm font-bold text-ink">{formatRs(order.total)}</span>
                      <ArrowRight className="h-4 w-4 text-muted rtl:rotate-180" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-4">
          <div className="rounded-3xl border border-line bg-paper p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{t(locale, "wholesaleStatus")}</p>
            <span className={cn("badge mt-2 ring-1 ring-inset", statusTone[status] ?? statusTone.NONE)}>
              {status === "APPROVED" ? <BadgeCheck className="h-3 w-3" /> : status === "REJECTED" ? <XCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
              {t(locale, statusKey[status] ?? "statusNone")}
            </span>

            <p className="mt-3 text-xs leading-relaxed text-muted">
              {status === "APPROVED"
                ? t(locale, "applicationApprovedText")
                : status === "PENDING"
                  ? t(locale, "applicationPendingText")
                  : status === "REJECTED"
                    ? t(locale, "applicationRejectedText")
                    : t(locale, "bulkCtaText")}
            </p>

            {status !== "APPROVED" && (
              <Link href="/wholesale" className="btn-primary mt-4 w-full text-xs">
                {status === "NONE" ? t(locale, "applyWholesale") : t(locale, "updateApplication")}
              </Link>
            )}

            {(user.businessName || user.businessAddress) && (
              <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-[11px] text-muted">
                {user.businessName && (
                  <p className="flex items-start gap-1.5">
                    <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf" /> {user.businessName}
                  </p>
                )}
                {user.businessAddress && (
                  <p className="flex items-start gap-1.5">
                    <UserIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf" /> {user.businessAddress}
                  </p>
                )}
                {user.ntn && <p className="ps-5">NTN: {user.ntn}</p>}
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-forest p-5 text-cream">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-saffron">{t(locale, "help")}</p>
            <p className="mt-2 text-xs leading-relaxed text-cream/70">{t(locale, "orderHelp")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/track-order" className="rounded-full bg-white/10 px-3 py-2 text-[11px] font-bold text-cream transition hover:bg-white/20">
                {t(locale, "trackOrder")}
              </Link>
              <Link href="/contact" className="rounded-full bg-saffron px-3 py-2 text-[11px] font-bold text-forest">
                {t(locale, "contact")}
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
