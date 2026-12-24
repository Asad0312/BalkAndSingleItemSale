import { CheckoutForm } from "@/components/shop/checkout-form";
import { getCurrentUser } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const [locale, user, branches, paymentSettings] = await Promise.all([
    getLocale(),
    getCurrentUser(),
    prisma.branch.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.paymentSettings.findUnique({ where: { id: "default" } }),
  ]);

  return (
    <div className="container-x py-8 lg:py-12">
      <div className="max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">{t(locale, "checkout")}</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">{t(locale, "checkoutTitle")}</h1>
        <p className="mt-2 text-sm text-muted">{t(locale, "checkoutSubtitle")}</p>
      </div>

      <div className="mt-7">
        <CheckoutForm
          branches={branches.map((branch) => ({
            id: branch.id,
            name: branch.name,
            address: branch.address,
            city: branch.city,
            hours: branch.hours,
            phone: branch.phone,
          }))}
          defaultName={user?.name ?? ""}
          defaultPhone={user?.phone ?? ""}
          defaultEmail={user?.email ?? ""}
          paymentAccounts={{
            easypaisaName: paymentSettings?.easypaisaName ?? "",
            easypaisaPhone: paymentSettings?.easypaisaPhone ?? "",
            easypaisaEnabled: paymentSettings?.easypaisaEnabled ?? false,
            jazzcashName: paymentSettings?.jazzcashName ?? "",
            jazzcashPhone: paymentSettings?.jazzcashPhone ?? "",
            jazzcashEnabled: paymentSettings?.jazzcashEnabled ?? false,
          }}
          googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""}
        />
      </div>
    </div>
  );
}
