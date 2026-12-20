import { AlertCircle, Building2, Clock, MapPin, Phone, Plus } from "lucide-react";
import { saveBranchAction, toggleBranchAction } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata = { title: "Admin branches" };

export default async function AdminBranchesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const error = typeof sp.error === "string" ? sp.error : "";

  const branches = await prisma.branch.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">Operations</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">Pickup branches</h1>
        <p className="mt-1 text-sm text-muted">Only active branches appear at checkout.</p>
      </div>

      {error && (
        <p className="flex items-center gap-2 rounded-2xl bg-rose-100 px-4 py-3 text-xs font-semibold text-rose">
          <AlertCircle className="h-4 w-4" /> {error}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr] xl:items-start">
        <div className="space-y-3">
          {branches.map((branch) => (
            <div key={branch.id} className="rounded-3xl border border-line bg-paper p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-ink">{branch.name}</h2>
                    <span className={cn("badge", branch.isActive ? "bg-leaf-100 text-forest" : "bg-sand text-muted")}>
                      {branch.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>
                  <p className="mt-1 flex items-start gap-1.5 text-xs text-muted">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {branch.address} · {branch.city}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-muted">
                    {branch.phone && <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" /> {branch.phone}</span>}
                    {branch.hours && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {branch.hours}</span>}
                  </p>
                </div>
                <form action={toggleBranchAction}>
                  <input type="hidden" name="id" value={branch.id} />
                  <button type="submit" className="rounded-full border border-line px-3 py-1.5 text-[11px] font-bold text-ink transition hover:bg-cream">
                    {branch.isActive ? "Hide" : "Activate"}
                  </button>
                </form>
              </div>

              <form action={saveBranchAction} className="mt-4 border-t border-line pt-4">
                <input type="hidden" name="id" value={branch.id} />
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold text-muted">Name</label>
                    <input name="name" defaultValue={branch.name} className="input h-9 px-2.5 py-1.5 text-xs" />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold text-muted">City</label>
                    <input name="city" defaultValue={branch.city} className="input h-9 px-2.5 py-1.5 text-xs" />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold text-muted">Phone</label>
                    <input name="phone" defaultValue={branch.phone ?? ""} className="input h-9 px-2.5 py-1.5 text-xs" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[10px] font-semibold text-muted">Address</label>
                    <input name="address" defaultValue={branch.address} className="input h-9 px-2.5 py-1.5 text-xs" />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold text-muted">Hours</label>
                    <input name="hours" defaultValue={branch.hours ?? ""} className="input h-9 px-2.5 py-1.5 text-xs" />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold text-muted">Sort order</label>
                    <input name="sortOrder" type="number" defaultValue={branch.sortOrder} className="input h-9 px-2.5 py-1.5 text-xs" />
                  </div>
                  <label className="flex items-center gap-2 pt-5 text-[11px] font-semibold text-ink">
                    <input type="checkbox" name="isActive" defaultChecked={branch.isActive} className="h-4 w-4 accent-[#0a79cb]" />
                    Active
                  </label>
                  <div className="flex items-end">
                    <button type="submit" className="btn-primary h-9 px-4 text-xs">Save</button>
                  </div>
                </div>
              </form>
            </div>
          ))}
        </div>

        <aside className="xl:sticky xl:top-6">
          <form action={saveBranchAction} className="rounded-3xl border border-line bg-paper p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <Building2 className="h-4 w-4 text-leaf" /> New branch
            </h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label" htmlFor="branch-name">Name</label>
                <input id="branch-name" name="name" required className="input" placeholder="Bulkly Multan — Cantt" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="branch-city">City</label>
                  <input id="branch-city" name="city" required className="input" placeholder="Multan" />
                </div>
                <div>
                  <label className="label" htmlFor="branch-phone">Phone</label>
                  <input id="branch-phone" name="phone" className="input" placeholder="0300…" />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="branch-address">Address</label>
                <input id="branch-address" name="address" required className="input" placeholder="Shop 12, Main Road" />
              </div>
              <div>
                <label className="label" htmlFor="branch-hours">Hours</label>
                <input id="branch-hours" name="hours" className="input" placeholder="Mon–Sat, 10am – 9pm" />
              </div>
              <div>
                <label className="label" htmlFor="branch-order">Sort order</label>
                <input id="branch-order" name="sortOrder" type="number" defaultValue={branches.length} className="input" />
              </div>
              <label className="flex items-center gap-2 text-[11px] font-semibold text-ink">
                <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 accent-[#0a79cb]" />
                Active (shown at checkout)
              </label>
            </div>
            <button type="submit" className="btn-primary mt-4 w-full text-xs">
              <Plus className="h-4 w-4" /> Add branch
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
