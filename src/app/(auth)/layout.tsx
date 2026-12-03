import Link from "next/link";
import { Package, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { site } from "@/lib/site";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();

  return (
    <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-forest p-10 text-cream lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-10" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-saffron/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-leaf/30 blur-3xl" />

        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="relative grid h-11 w-11 place-items-center rounded-2xl bg-cream text-forest">
            <Package className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-forest bg-saffron" />
          </span>
          <span className="leading-none">
            <span className="block font-display text-2xl font-bold">{site.name}</span>
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.18em] text-cream/50">
              {locale === "ur" ? site.taglineUr : site.tagline}
            </span>
          </span>
        </Link>

        <div className="relative max-w-md">
          <span className="badge bg-saffron text-forest">{t(locale, "heroBadge")}</span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.07]">
            {t(locale, "heroTitle1")}
            <br />
            <span className="text-saffron">{t(locale, "heroTitle2")}</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-cream/65">{t(locale, "heroSubtitle")}</p>

          <ul className="mt-7 space-y-3">
            {[
              { icon: Sparkles, text: t(locale, "wholesaleBenefit1Text") },
              { icon: Truck, text: t(locale, "trustPickupText") },
              { icon: ShieldCheck, text: t(locale, "trustQualityText") },
            ].map((item) => (
              <li key={item.text} className="flex items-start gap-3 text-xs text-cream/70">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/10 text-saffron">
                  <item.icon className="h-4 w-4" />
                </span>
                <span className="pt-1.5">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-[11px] text-cream/40">
          © {new Date().getFullYear()} {site.name} · Lahore · Karachi · Islamabad
        </p>
      </aside>

      <div className="flex flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 lg:justify-end lg:border-0">
          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-cream">
              <Package className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-bold text-ink">{site.name}</span>
          </Link>
          <Link href="/" className="text-xs font-semibold text-muted hover:text-forest">
            ← {t(locale, "backToShop")}
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
