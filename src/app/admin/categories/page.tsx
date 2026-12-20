import { AlertCircle, Plus, Tags, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteCategoryAction, saveCategoryAction } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Admin categories" };

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const error = typeof sp.error === "string" ? sp.error : "";

  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">Catalogue</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">Categories</h1>
        <p className="mt-1 text-sm text-muted">Organise the shop navigation and home page tiles.</p>
      </div>

      {error && (
        <p className="flex items-center gap-2 rounded-2xl bg-rose-100 px-4 py-3 text-xs font-semibold text-rose">
          <AlertCircle className="h-4 w-4" /> {error}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr] xl:items-start">
        <div className="space-y-3">
          {categories.map((category) => (
            <div key={category.id} className="rounded-3xl border border-line bg-paper p-4">
              <form action={saveCategoryAction}>
                <input type="hidden" name="id" value={category.id} />
                <div className="flex flex-wrap items-end gap-2">
                  <div className="w-16">
                    <label className="mb-1 block text-[10px] font-semibold text-muted">Emoji</label>
                    <input name="emoji" defaultValue={category.emoji} className="input h-10 px-2 py-2 text-center text-base" />
                  </div>
                  <div className="min-w-[140px] flex-1">
                    <label className="mb-1 block text-[10px] font-semibold text-muted">Name (EN)</label>
                    <input name="name" defaultValue={category.name} className="input h-10 py-2 text-xs" />
                  </div>
                  <div className="min-w-[140px] flex-1">
                    <label className="mb-1 block text-[10px] font-semibold text-muted">Name (UR)</label>
                    <input name="nameUr" defaultValue={category.nameUr} className="input h-10 py-2 text-xs" dir="rtl" />
                  </div>
                  <div className="w-24">
                    <label className="mb-1 block text-[10px] font-semibold text-muted">Slug</label>
                    <input name="slug" defaultValue={category.slug} className="input h-10 px-2 py-2 text-xs" dir="ltr" />
                  </div>
                  <div className="w-16">
                    <label className="mb-1 block text-[10px] font-semibold text-muted">Order</label>
                    <input name="sortOrder" type="number" defaultValue={category.sortOrder} className="input h-10 px-2 py-2 text-xs" />
                  </div>
                  <button type="submit" className="btn-primary h-10 px-4 text-xs">Save</button>
                </div>
                <div className="mt-2">
                  <input
                    name="description"
                    defaultValue={category.description ?? ""}
                    placeholder="Short description shown on the shop page (optional)"
                    className="input h-9 py-2 text-[11px]"
                  />
                </div>
              </form>

              <div className="mt-2 flex items-center justify-between border-t border-line/70 pt-2">
                <span className="text-[10px] text-muted">{category._count.products} products</span>
                <form action={deleteCategoryAction}>
                  <input type="hidden" name="id" value={category.id} />
                  <ConfirmButton
                    className="grid h-8 w-8 place-items-center rounded-full text-muted transition hover:bg-rose-100 hover:text-rose"
                    message={`Delete category "${category.name}"? Products inside must be moved first.`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </ConfirmButton>
                </form>
              </div>
            </div>
          ))}
        </div>

        <aside className="xl:sticky xl:top-6">
          <form action={saveCategoryAction} className="rounded-3xl border border-line bg-paper p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <Tags className="h-4 w-4 text-leaf" /> New category
            </h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label" htmlFor="new-cat-name">Name (EN)</label>
                <input id="new-cat-name" name="name" required className="input" placeholder="Gift sets" />
              </div>
              <div>
                <label className="label" htmlFor="new-cat-name-ur">Name (UR)</label>
                <input id="new-cat-name-ur" name="nameUr" className="input" placeholder="گفٹ سیٹ" dir="rtl" />
              </div>
              <div className="grid grid-cols-[72px_1fr] gap-3">
                <div>
                  <label className="label" htmlFor="new-cat-emoji">Emoji</label>
                  <input id="new-cat-emoji" name="emoji" defaultValue="🎁" className="input px-2 text-center" />
                </div>
                <div>
                  <label className="label" htmlFor="new-cat-slug">Slug (optional)</label>
                  <input id="new-cat-slug" name="slug" className="input" placeholder="gift-sets" dir="ltr" />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="new-cat-desc">Description</label>
                <textarea id="new-cat-desc" name="description" rows={2} className="input resize-none" placeholder="Optional" />
              </div>
              <div>
                <label className="label" htmlFor="new-cat-order">Sort order</label>
                <input id="new-cat-order" name="sortOrder" type="number" defaultValue={categories.length} className="input" />
              </div>
            </div>
            <button type="submit" className="btn-primary mt-4 w-full text-xs">
              <Plus className="h-4 w-4" /> Add category
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
