import type { Metadata } from "next";
import { CreditCard } from "lucide-react";
import { savePaymentSettingsAction } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Payment methods" };

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const [settings, params] = await Promise.all([
    prisma.paymentSettings.findUnique({ where: { id: "default" } }),
    searchParams,
  ]);
  const error = typeof params.error === "string" ? params.error.replaceAll("+", " ") : "";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">Checkout</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">Payment methods</h1>
        <p className="mt-1 text-sm text-muted">
          Turn online payment methods on or off. Disabled methods are hidden from checkout and cannot be used to place orders.
        </p>
      </div>
      <form action={savePaymentSettingsAction} className="space-y-5 rounded-3xl border border-line bg-paper p-5 sm:p-6">
        {error && <p className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-semibold text-rose">{error}</p>}
        {params.saved === "1" && <p className="rounded-xl bg-leaf-100 px-3 py-2 text-xs font-semibold text-forest">Payment details saved.</p>}

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <CreditCard className="h-5 w-5 text-leaf" /> JazzCash
            </h2>
            <label className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                name="jazzcashEnabled"
                defaultChecked={settings?.jazzcashEnabled ?? false}
                className="h-4 w-4 accent-[#2c388c]"
              />
              Enable at checkout
            </label>
          </div>
          <p className={`text-[11px] font-semibold ${settings?.jazzcashEnabled ? "text-forest" : "text-muted"}`}>
            {settings?.jazzcashEnabled ? "Enabled at checkout" : "Disabled at checkout"}
          </p>
          <label className="label" htmlFor="jazzcash-name">Account holder name</label>
          <input
            id="jazzcash-name"
            name="jazzcashName"
            className="input"
            defaultValue={settings?.jazzcashName ?? ""}
            placeholder="Name on JazzCash account"
          />
          <label className="label" htmlFor="jazzcash-phone">Account mobile number</label>
          <input
            id="jazzcash-phone"
            name="jazzcashPhone"
            className="input"
            inputMode="tel"
            defaultValue={settings?.jazzcashPhone ?? ""}
            placeholder="03xx xxxxxxx"
          />
        </section>

        <section className="space-y-3 border-t border-line pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <CreditCard className="h-5 w-5 text-leaf" /> EasyPaisa
            </h2>
            <label className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                name="easypaisaEnabled"
                defaultChecked={settings?.easypaisaEnabled ?? false}
                className="h-4 w-4 accent-[#2c388c]"
              />
              Enable at checkout
            </label>
          </div>
          <p className={`text-[11px] font-semibold ${settings?.easypaisaEnabled ? "text-forest" : "text-muted"}`}>
            {settings?.easypaisaEnabled ? "Enabled at checkout" : "Disabled at checkout"}
          </p>
          <label className="label" htmlFor="easypaisa-name">Account holder name</label>
          <input
            id="easypaisa-name"
            name="easypaisaName"
            className="input"
            defaultValue={settings?.easypaisaName ?? ""}
            placeholder="Name on EasyPaisa account"
          />
          <label className="label" htmlFor="easypaisa-phone">Account mobile number</label>
          <input
            id="easypaisa-phone"
            name="easypaisaPhone"
            className="input"
            inputMode="tel"
            defaultValue={settings?.easypaisaPhone ?? ""}
            placeholder="03xx xxxxxxx"
          />
        </section>

        <p className="text-xs text-muted">
          A method is available at checkout only when it is enabled and has an account name and mobile number saved.
        </p>
        <button type="submit" className="btn-primary w-full">Save payment details</button>
      </form>
    </div>
  );
}
