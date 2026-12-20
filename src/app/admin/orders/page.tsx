import Link from "next/link";
import { ArrowRight, Search, ShoppingCart } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRs } from "@/lib/pricing";
import { ORDER_STATUSES, STATUS_STYLES } from "@/lib/site";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Admin orders" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const orders = await prisma.order.findMany({
    where: {
      ...(status && (ORDER_STATUSES as readonly string[]).includes(status) ? { status } : {}),
      ...(q
        ? {
            OR: [
              { orderNo: { contains: q } },
              { customerName: { contains: q } },
              { phone: { contains: q } },
            ],
          }
        : {}),
    },
    include: { items: { select: { qty: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const counts = await prisma.order.groupBy({ by: ["status"], _count: { _all: true } });
  const countMap = new Map(counts.map((entry) => [entry.status, entry._count._all]));

  function href(nextStatus: string) {
    const query = new URLSearchParams();
    if (nextStatus) query.set("status", nextStatus);
    if (q) query.set("q", q);
    const qs = query.toString();
    return qs ? `/admin/orders?${qs}` : "/admin/orders";
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">Operations</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">Orders</h1>
          <p className="mt-1 text-sm text-muted">Confirm, pack and complete delivery or pickup orders.</p>
        </div>
        <form className="flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Order no, name, phone…"
              className="input h-10 w-56 ps-9 py-2 text-xs"
            />
          </div>
          <button type="submit" className="btn-primary h-10 px-4 text-xs">Search</button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href={href("")}
          className={cn(
            "rounded-full border px-3 py-1.5 text-xs font-semibold",
            !status ? "border-forest bg-forest text-cream" : "border-line bg-paper text-ink hover:border-leaf/50"
          )}
        >
          All ({[...countMap.values()].reduce((sum, value) => sum + value, 0)})
        </Link>
        {ORDER_STATUSES.map((entry) => (
          <Link
            key={entry}
            href={href(entry)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold",
              status === entry ? "border-forest bg-forest text-cream" : "border-line bg-paper text-ink hover:border-leaf/50"
            )}
          >
            {entry} ({countMap.get(entry) ?? 0})
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-paper/60 p-10 text-center">
          <ShoppingCart className="mx-auto h-8 w-8 text-muted" />
          <p className="mt-3 text-sm font-semibold text-ink">No orders found</p>
          <p className="mt-1 text-xs text-muted">Try a different filter or clear the search.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-paper">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-cream/70 text-[10px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 text-start font-bold">Order</th>
                  <th className="px-3 py-3 text-start font-bold">Customer</th>
                  <th className="px-3 py-3 text-start font-bold">Delivery / pickup</th>
                  <th className="px-3 py-3 text-start font-bold">Items</th>
                  <th className="px-3 py-3 text-start font-bold">Status</th>
                  <th className="px-3 py-3 text-end font-bold">Total</th>
                  <th className="px-3 py-3" />
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t border-line/70 hover:bg-cream/40">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-forest" dir="ltr">{order.orderNo}</p>
                      <p className="mt-0.5 text-[10px] text-muted">{formatDateTime(order.createdAt)}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-ink">{order.customerName}</p>
                      <p className="text-[10px] text-muted" dir="ltr">{order.phone}</p>
                    </td>
                    <td className="max-w-[180px] truncate px-3 py-3 text-[11px] text-muted">{order.pickupBranch}</td>
                    <td className="px-3 py-3 text-ink">{order.items.reduce((sum, item) => sum + item.qty, 0)}</td>
                    <td className="px-3 py-3">
                      <span className={cn("badge", STATUS_STYLES[order.status] ?? "bg-sand text-ink")}>{order.status}</span>
                    </td>
                    <td className="px-3 py-3 text-end font-bold text-ink">{formatRs(order.total)}</td>
                    <td className="px-3 py-3 text-end">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-forest hover:underline"
                      >
                        Open <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
