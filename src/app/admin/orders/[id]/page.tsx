import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, MessageCircle, Phone, User } from "lucide-react";
import { updateOrderStatusAction } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRs } from "@/lib/pricing";
import { HOME_DELIVERY_LABEL, ORDER_STATUSES, STATUS_STYLES, whatsappCustomerLink } from "@/lib/site";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Order detail" };

function paymentMethodLabel(method: string) {
  if (method === "EASYPAISA") return "EasyPaisa";
  if (method === "JAZZCASH") return "JazzCash";
  return "Cash";
}

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, user: { select: { email: true, name: true, wholesaleStatus: true } } },
  });

  if (!order) notFound();

  const isDelivery = order.pickupBranch === HOME_DELIVERY_LABEL;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted hover:text-forest">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to orders
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink" dir="ltr">{order.orderNo}</h1>
          <p className="mt-1 text-sm text-muted">{formatDateTime(order.createdAt)}</p>
        </div>
        <span className={cn("badge", STATUS_STYLES[order.status] ?? "bg-sand text-ink")}>{order.status}</span>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-3xl border border-line bg-paper p-5">
            <h2 className="font-display text-lg font-bold text-ink">Items</h2>
            <div className="mt-3 divide-y divide-line rounded-2xl border border-line">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{item.name}</p>
                    <p className="text-[11px] text-muted">
                      {item.variantLabel} · {formatRs(item.unitPrice)} × {item.qty}
                      {item.priceType === "WHOLESALE" && <span className="ms-1 font-bold text-leaf">· WHOLESALE</span>}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-ink">{formatRs(item.lineTotal)}</span>
                </div>
              ))}
            </div>
            <dl className="mt-4 ms-auto max-w-xs space-y-2 text-xs">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-semibold text-ink">{formatRs(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery / pickup</dt><dd className="font-semibold text-leaf">Confirm with customer</dd></div>
              <div className="flex justify-between border-t border-line pt-2"><dt className="font-bold text-ink">Total</dt><dd className="font-display text-lg font-bold text-ink">{formatRs(order.total)}</dd></div>
            </dl>
          </section>

          <section className="rounded-3xl border border-line bg-paper p-5">
            <h2 className="font-display text-lg font-bold text-ink">Customer</h2>
            <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-2xl bg-cream p-3">
                <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted"><User className="h-3.5 w-3.5" /> Name</dt>
                <dd className="mt-1 font-semibold text-ink">{order.customerName}</dd>
                {order.user && (
                  <dd className="mt-0.5 text-[10px] text-muted">
                    Account: {order.user.email}{order.user.wholesaleStatus === "APPROVED" ? " · B2B" : ""}
                  </dd>
                )}
              </div>
              <div className="rounded-2xl bg-cream p-3">
                <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted"><Phone className="h-3.5 w-3.5" /> Phone</dt>
                <dd className="mt-1 font-semibold text-ink" dir="ltr">{order.phone}</dd>
                {order.email && <dd className="mt-0.5 text-[10px] text-muted" dir="ltr">{order.email}</dd>}
              </div>
              <div className="rounded-2xl bg-cream p-3 sm:col-span-2">
                {isDelivery && (
                  <>
                    <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted"><MapPin className="h-3.5 w-3.5" /> Delivery address</dt>
                    <dd className="mt-1 font-semibold text-ink">{(order.address || order.city) ? `${order.address}${order.address ? ", " : ""}${order.city}` : "—"}</dd>
                  </>
                )}
                <dt className={cn("text-[10px] font-bold uppercase tracking-wider text-muted", isDelivery && "mt-3")}>{isDelivery ? "Fulfillment" : "Pickup branch"}</dt>
                <dd className="mt-1 font-semibold text-ink">{order.pickupBranch}</dd>
              </div>
              <div className="rounded-2xl bg-cream p-3 sm:col-span-2">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">Payment method</dt>
                <dd className="mt-1 font-semibold text-ink">{paymentMethodLabel(order.paymentMethod)}</dd>
                {order.paymentReference && <dd className="mt-1 text-xs text-muted">Transaction ID: <span className="font-semibold text-ink">{order.paymentReference}</span></dd>}
                {order.paymentMethod !== "CASH" && <dd className="mt-1 text-[10px] text-muted">Mobile wallet payment ko order confirm karne se pehle verify karein.</dd>}
              </div>
              {order.note && (
                <div className="rounded-2xl bg-saffron-100/60 p-3 sm:col-span-2">
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-forest">Note</dt>
                  <dd className="mt-1 text-ink/80">{order.note}</dd>
                </div>
              )}
            </dl>
            <a
              href={whatsappCustomerLink(order.phone, `Salam ${order.customerName}! About your order ${order.orderNo}:`)}
              target="_blank"
              rel="noreferrer"
              className="btn-outline mt-4 text-xs"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp customer
            </a>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {[
                ["Order confirmation", `Salam ${order.customerName}! Aapka order ${order.orderNo} confirm ho gaya hai.`],
                ["Order completed", `Salam ${order.customerName}! Aapka order ${order.orderNo} complete ho gaya hai.`],
              ].map(([label, message]) => (
                <a key={label} href={whatsappCustomerLink(order.phone, message)} target="_blank" rel="noreferrer" className="btn-outline justify-center text-[11px]">
                  <MessageCircle className="h-3.5 w-3.5" /> {label}
                </a>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-3xl border border-line bg-paper p-5">
            <h2 className="font-display text-lg font-bold text-ink">Update status</h2>
            <p className="mt-1 text-[11px] text-muted">Customer sees this on their receipt instantly.</p>
            <form action={updateOrderStatusAction} className="mt-4 space-y-2">
              <input type="hidden" name="id" value={order.id} />
              <input type="hidden" name="redirectTo" value={`/admin/orders/${order.id}`} />
              <select name="status" defaultValue={order.status} className="input text-xs">
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <button type="submit" className="btn-primary w-full text-xs">Save status</button>
            </form>
          </section>

          <section className="rounded-3xl border border-line bg-paper p-5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Quick actions</p>
            <div className="mt-3 grid gap-2">
              {(["CONFIRMED", "READY", "COMPLETED", "CANCELLED"] as const).map((status) => (
                <form key={status} action={updateOrderStatusAction}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="status" value={status} />
                  <input type="hidden" name="redirectTo" value={`/admin/orders/${order.id}`} />
                  <button
                    type="submit"
                    className={cn(
                      "w-full rounded-xl border px-3 py-2 text-xs font-bold transition",
                      status === "CANCELLED"
                        ? "border-rose/30 text-rose hover:bg-rose-100"
                        : "border-line text-ink hover:border-leaf/50 hover:bg-cream"
                    )}
                  >
                    Mark {status.toLowerCase()}
                  </button>
                </form>
              ))}
            </div>
          </section>

          <Link href={`/order/${order.orderNo}`} className="btn-outline w-full text-xs">
            View customer receipt
          </Link>
        </aside>
      </div>
    </div>
  );
}
