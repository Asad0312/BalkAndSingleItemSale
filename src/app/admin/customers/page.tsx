import { Mail, Phone, ShoppingBag, UserRound } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRs } from "@/lib/pricing";
import { cn, formatDate, initials } from "@/lib/utils";

export const metadata = { title: "Admin customers" };

const wholesaleStyles: Record<string, string> = {
  NONE: "bg-sand text-ink",
  PENDING: "bg-saffron-100 text-forest ring-saffron/40",
  APPROVED: "bg-leaf-100 text-forest ring-leaf/30",
  REJECTED: "bg-rose-100 text-rose ring-rose/30",
};

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const role = typeof sp.role === "string" ? sp.role : "";
  const wholesale = typeof sp.wholesale === "string" ? sp.wholesale : "";

  const where = {
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { email: { contains: q } },
            { phone: { contains: q } },
            { businessName: { contains: q } },
          ],
        }
      : {}),
    ...(role === "ADMIN" || role === "CUSTOMER" ? { role } : {}),
    ...(wholesale && ["NONE", "PENDING", "APPROVED", "REJECTED"].includes(wholesale)
      ? { wholesaleStatus: wholesale }
      : {}),
  };

  const [users, totalCount, customerCount, adminCount, pendingWholesale] = await Promise.all([
    prisma.user.findMany({
      omit: { passwordHash: true },
      where,
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { orders: true } },
        orders: {
          where: { status: { not: "CANCELLED" } },
          select: { total: true },
        },
      },
      take: 200,
    }),
    prisma.user.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.user.count({ where: { wholesaleStatus: "PENDING" } }),
  ]);

  function href(next: Record<string, string>) {
    const params = new URLSearchParams();
    const merged = { q, role, wholesale, ...next };
    for (const [key, value] of Object.entries(merged)) {
      if (value) params.set(key, value);
    }
    const qs = params.toString();
    return `/admin/customers${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">Accounts</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">Customers</h1>
          <p className="mt-1 text-sm text-muted">
            Every account created on the store appears here. {totalCount} total.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total accounts", value: totalCount, tone: "bg-sand text-forest" },
          { label: "Customers", value: customerCount, tone: "bg-leaf-100 text-forest" },
          { label: "Admins", value: adminCount, tone: "bg-cream text-ink" },
          { label: "Wholesale pending", value: pendingWholesale, tone: "bg-saffron-100 text-forest" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-line bg-paper p-4 shadow-card">
            <div className={cn("inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide", stat.tone)}>
              {stat.label}
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-ink">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-line bg-paper p-4 shadow-card">
        <form className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Mail className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search name, email, phone, business..."
              className="input ps-10"
            />
          </div>
          <select name="role" defaultValue={role} className="input lg:w-44">
            <option value="">All roles</option>
            <option value="CUSTOMER">Customer</option>
            <option value="ADMIN">Admin</option>
          </select>
          <select name="wholesale" defaultValue={wholesale} className="input lg:w-52">
            <option value="">All wholesale statuses</option>
            <option value="NONE">None</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <button type="submit" className="btn-primary text-xs">Filter</button>
          {(q || role || wholesale) && (
            <a href="/admin/customers" className="btn-outline text-xs">Clear</a>
          )}
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-paper shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead className="bg-cream text-[10px] font-bold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3 text-start">Customer</th>
                <th className="px-4 py-3 text-start">Contact</th>
                <th className="px-4 py-3 text-start">Role</th>
                <th className="px-4 py-3 text-start">Wholesale</th>
                <th className="px-4 py-3 text-start">Orders</th>
                <th className="px-4 py-3 text-start">Spent</th>
                <th className="px-4 py-3 text-start">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center">
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-sand text-forest">
                      <UserRound className="h-5 w-5" />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-ink">No accounts found</p>
                    <p className="mt-1 text-xs text-muted">Try a different search or filter.</p>
                  </td>
                </tr>
              )}
              {users.map((user) => {
                const spent = user.orders.reduce((sum, order) => sum + order.total, 0);
                return (
                  <tr key={user.id} className="border-t border-line/70 align-top hover:bg-cream/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest text-xs font-bold text-cream">
                          {initials(user.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{user.name}</p>
                          {user.businessName && (
                            <p className="truncate text-[11px] text-muted">{user.businessName}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="flex items-center gap-1.5 text-xs text-ink">
                        <Mail className="h-3.5 w-3.5 text-muted" />
                        <span className="truncate">{user.email}</span>
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted">
                        <Phone className="h-3.5 w-3.5" />
                        <span>{user.phone || "—"}</span>
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
                          user.role === "ADMIN" ? "bg-forest text-cream" : "bg-sand text-ink"
                        )}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ring-transparent",
                          wholesaleStyles[user.wholesaleStatus] ?? "bg-sand text-ink"
                        )}
                      >
                        {user.wholesaleStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                        <ShoppingBag className="h-3.5 w-3.5 text-muted" />
                        {user._count.orders}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink">{formatRs(spent)}</td>
                    <td className="px-4 py-3 text-xs text-muted">{formatDate(user.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11px] text-muted">
        Showing up to 200 accounts. Use search to find a specific customer.
      </p>
    </div>
  );
}
