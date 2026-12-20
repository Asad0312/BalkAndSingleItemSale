import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CircleDollarSign,
  Clock,
  Package,
  ShoppingCart,
  TriangleAlert,
  Users,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRs } from "@/lib/pricing";
import { STATUS_STYLES } from "@/lib/site";
import { cn, formatDate } from "@/lib/utils";

export const metadata = { title: "Admin dashboard" };

export default async function AdminDashboard() {
  await requireAdmin();
  const [orderCount, revenueAgg, productCount, customerCount, pendingWholesale, recentOrders, lowStock, totalVariants] =
    await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({ _sum: { total: true }, where: { status: { not: "CANCELLED" } } }),
      prisma.product.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.user.findMany({
        omit: { passwordHash: true },
        where: { wholesaleStatus: "PENDING" },
        orderBy: { createdAt: "asc" },
        take: 5,
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { items: { select: { qty: true } } },
      }),
      prisma.variant.findMany({
        where: { stock: { lte: 10 } },
        include: { product: { select: { name: true, slug: true } } },
        orderBy: { stock: "asc" },
        take: 6,
      }),
      prisma.variant.count(),
    ]);

  const stats = [
    { label: "Revenue (paid pipeline)", value: formatRs(revenueAgg._sum.total ?? 0), icon: CircleDollarSign, tone: "bg-leaf-100 text-forest" },
    { label: "Orders", value: String(orderCount), icon: ShoppingCart, tone: "bg-saffron-100 text-forest" },
    { label: "Products", value: `${productCount} · ${totalVariants} sizes`, icon: Package, tone: "bg-[#e3f3fd] text-[#1a4b9c]" },
    { label: "Customers", value: String(customerCount), icon: Users, tone: "bg-[#fdf5dc] text-[#0a79cb]" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">Overview</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">Everything happening at Bulkly today.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/products/new" className="btn-primary text-xs">
            <Package className="h-4 w-4" /> New product
          </Link>
          <Link href="/admin/orders" className="btn-outline text-xs">
            All orders <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-line bg-paper p-4">
            <span className={cn("grid h-10 w-10 place-items-center rounded-2xl", stat.tone)}>
              <stat.icon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-muted">{stat.label}</p>
            <p className="mt-0.5 font-display text-xl font-bold text-ink">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <section className="overflow-hidden rounded-3xl border border-line bg-paper">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">Recent orders</h2>
              <p className="text-[11px] text-muted">Latest activity across branches and deliveries.</p>
            </div>
            <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="p-6 text-sm text-muted">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-cream/70 text-[10px] uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3 text-start font-bold">Order</th>
                    <th className="px-3 py-3 text-start font-bold">Customer</th>
                    <th className="px-3 py-3 text-start font-bold">Status</th>
                    <th className="px-3 py-3 text-end font-bold">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-t border-line/70">
                      <td className="px-5 py-3">
                        <Link href={`/admin/orders/${order.id}`} className="font-semibold text-forest hover:underline" dir="ltr">
                          {order.orderNo}
                        </Link>
                        <p className="mt-0.5 text-[10px] text-muted">{formatDate(order.createdAt)}</p>
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-medium text-ink">{order.customerName}</p>
                        <p className="text-[10px] text-muted" dir="ltr">{order.phone}</p>
                      </td>
                      <td className="px-3 py-3">
                        <span className={cn("badge", STATUS_STYLES[order.status] ?? "bg-sand text-ink")}>{order.status}</span>
                      </td>
                      <td className="px-3 py-3 text-end font-bold text-ink">{formatRs(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-3xl border border-line bg-paper p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                <Users className="h-4 w-4 text-leaf" /> Wholesale requests
              </h2>
              <Link href="/admin/wholesale" className="text-[11px] font-bold text-forest hover:underline">
                Manage
              </Link>
            </div>
            {pendingWholesale.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-xs text-muted">No pending applications. All clear.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {pendingWholesale.map((user) => (
                  <li key={user.id} className="rounded-2xl border border-line bg-cream/60 p-3">
                    <p className="text-xs font-bold text-ink">{user.businessName || user.name}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{user.email}</p>
                    <p className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-saffron">
                      <Clock className="h-3 w-3" /> Waiting since {formatDate(user.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-3xl border border-line bg-paper p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <TriangleAlert className="h-4 w-4 text-rose" /> Low stock
            </h2>
            {lowStock.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-leaf-100 px-4 py-3 text-xs text-forest">
                <BadgeCheck className="mr-1 inline h-3.5 w-3.5" /> Stock levels look healthy.
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {lowStock.map((variant) => (
                  <li key={variant.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0 truncate text-ink">
                      {variant.product.name} <span className="text-muted">· {variant.label}</span>
                    </span>
                    <span className={cn("badge shrink-0", variant.stock === 0 ? "bg-rose-100 text-rose" : "bg-saffron-100 text-forest")}>
                      {variant.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/admin/products" className="mt-4 inline-flex text-[11px] font-bold text-forest hover:underline">
              Update stock →
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
