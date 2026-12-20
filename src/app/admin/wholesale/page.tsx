import {
  BadgeCheck,
  Building2,
  Check,
  Clock,
  Mail,
  MapPin,
  Phone,
  UserRound,
  X,
} from "lucide-react";
import { decideWholesaleAction } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cn, formatDate } from "@/lib/utils";

export const metadata = { title: "Admin wholesale" };

const groups = [
  { status: "PENDING", title: "Pending review", tone: "bg-saffron-100 text-forest" },
  { status: "APPROVED", title: "Approved accounts", tone: "bg-leaf-100 text-forest" },
  { status: "REJECTED", title: "Rejected", tone: "bg-rose-100 text-rose" },
] as const;

export default async function AdminWholesalePage() {
  await requireAdmin();
  const users = await prisma.user.findMany({
    omit: { passwordHash: true },
    where: { wholesaleStatus: { in: ["PENDING", "APPROVED", "REJECTED"] } },
    orderBy: { createdAt: "desc" },
  });

  const pendingCount = users.filter((user) => user.wholesaleStatus === "PENDING").length;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">Customers</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">Wholesale accounts</h1>
        <p className="mt-1 text-sm text-muted">
          {pendingCount > 0 ? `${pendingCount} application${pendingCount > 1 ? "s" : ""} waiting for review.` : "No pending applications."}
        </p>
      </div>

      {groups.map((group) => {
        const list = users.filter((user) => user.wholesaleStatus === group.status);
        return (
          <section key={group.status} className="space-y-3">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-bold text-ink">{group.title}</h2>
              <span className={cn("badge", group.tone)}>{list.length}</span>
            </div>

            {list.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line bg-paper/60 px-4 py-5 text-xs text-muted">
                Nothing here yet.
              </p>
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {list.map((user) => (
                  <article key={user.id} className="rounded-3xl border border-line bg-paper p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-lg font-bold text-ink">{user.businessName || user.name}</p>
                        <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] text-muted">
                          <UserRound className="h-3.5 w-3.5" /> {user.name}
                        </p>
                      </div>
                      <span className={cn("badge", group.tone)}>
                        {group.status === "PENDING" ? <Clock className="h-3 w-3" /> : group.status === "APPROVED" ? <BadgeCheck className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        {group.status}
                      </span>
                    </div>

                    <dl className="mt-4 grid gap-2 text-[11px] text-muted">
                      <div className="flex items-start gap-2"><Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf" /><span dir="ltr">{user.email}</span></div>
                      {user.phone && <div className="flex items-start gap-2"><Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf" /><span dir="ltr">{user.phone}</span></div>}
                      {user.businessAddress && <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf" />{user.businessAddress}</div>}
                      {user.ntn && <div className="flex items-start gap-2"><Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf" />NTN: {user.ntn}</div>}
                      <div className="ps-5 text-[10px] text-muted/70">Applied {formatDate(user.createdAt)}</div>
                    </dl>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
                      {group.status !== "APPROVED" && (
                        <form action={decideWholesaleAction}>
                          <input type="hidden" name="userId" value={user.id} />
                          <input type="hidden" name="decision" value="APPROVED" />
                          <button type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-2 text-[11px] font-bold text-cream transition hover:bg-forest-700">
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                        </form>
                      )}
                      {group.status !== "REJECTED" && (
                        <form action={decideWholesaleAction}>
                          <input type="hidden" name="userId" value={user.id} />
                          <input type="hidden" name="decision" value="REJECTED" />
                          <button type="submit" className="inline-flex items-center gap-1.5 rounded-full border border-rose/30 px-3 py-2 text-[11px] font-bold text-rose transition hover:bg-rose-100">
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        </form>
                      )}
                      {group.status !== "PENDING" && (
                        <form action={decideWholesaleAction}>
                          <input type="hidden" name="userId" value={user.id} />
                          <input type="hidden" name="decision" value="PENDING" />
                          <button type="submit" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-[11px] font-bold text-muted transition hover:bg-cream">
                            <Clock className="h-3.5 w-3.5" /> Re-review
                          </button>
                        </form>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
