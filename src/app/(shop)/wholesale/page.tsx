import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock,
  MessageCircle,
  Package,
  Store,
  Tag,
  Truck,
  XCircle,
} from "lucide-react";
import { WholesaleForm } from "@/components/shop/wholesale-form";
import { getCurrentUser } from "@/lib/auth";
import { t, type DictKey } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { whatsappLink } from "@/lib/site";

export const metadata = { title: "Wholesale" };

export default async function WholesalePage() {
  const [locale, user] = await Promise.all([getLocale(), getCurrentUser()]);

  const benefits = [
    { icon: Tag, title: "wholesaleBenefit1Title", text: "wholesaleBenefit1Text" },
    { icon: Package, title: "wholesaleBenefit2Title", text: "wholesaleBenefit2Text" },
    { icon: MessageCircle, title: "wholesaleBenefit3Title", text: "wholesaleBenefit3Text" },
  ] as const;

  const tiers = [
    { icon: Store, label: "wholesaleTierRow1", value: "wholesaleTierRow1Value", tone: "bg-sand text-forest" },
    { icon: Truck, label: "wholesaleTierRow2", value: "wholesaleTierRow2Value", tone: "bg-saffron text-forest" },
    { icon: BadgeCheck, label: "wholesaleTierRow3", value: "wholesaleTierRow3Value", tone: "bg-forest text-saffron" },
  ] as const;

  const faqs = [
    { q: "wholesaleFaq1Q", a: "wholesaleFaq1A" },
    { q: "wholesaleFaq2Q", a: "wholesaleFaq2A" },
    { q: "wholesaleFaq3Q", a: "wholesaleFaq3A" },
  ] as const;

  const status = user?.wholesaleStatus ?? "NONE";

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line bg-forest text-cream">
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-10" />
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-saffron/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-leaf/30 blur-3xl" />
        <div className="container-x relative grid gap-10 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
          <div>
            <span className="badge bg-saffron text-forest">
              <BadgeCheck className="h-3.5 w-3.5" /> {t(locale, "wholesale")}
            </span>
            <h1 className="mt-4 max-w-xl font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
              {t(locale, "wholesaleHeroTitle")}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-cream/70">
              {t(locale, "wholesaleHeroSubtitle")}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#apply" className="btn-saffron px-6">
                {t(locale, "bulkCtaApply")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </a>
              <a
                href={whatsappLink("Salam! I want to discuss wholesale buying at Bulkly.")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/25 px-6 py-3 text-sm font-semibold text-cream transition hover:bg-cream/10"
              >
                <MessageCircle className="h-4 w-4" /> {t(locale, "wholesaleCtaWhatsapp")}
              </a>
            </div>

            <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {[
                { value: "1", label: locale === "ur" ? "عدد سے" : "piece minimum" },
                { value: "24h", label: locale === "ur" ? "پیکنگ" : "packing" },
                { value: "3", label: locale === "ur" ? "پک اپ شہر" : "pickup cities" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dd className="font-display text-2xl font-bold text-saffron">{stat.value}</dd>
                  <dt className="mt-1 text-[11px] text-cream/60">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 backdrop-blur">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-saffron">
                {t(locale, "wholesaleTiersTitle")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-cream/60">{t(locale, "wholesaleTiersText")}</p>
              <div className="mt-4 space-y-2.5">
                {tiers.map((tier) => (
                  <div key={tier.label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-forest/40 p-3">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tier.tone}`}>
                      <tier.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] text-cream/60">{t(locale, tier.label as DictKey)}</p>
                      <p className="text-sm font-bold text-cream">{t(locale, tier.value as DictKey)}</p>
                    </div>
                    <Check className="h-4 w-4 shrink-0 text-saffron" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-14">
        <div className="grid gap-4 md:grid-cols-3">
          {benefits.map((benefit) => (
            <div key={benefit.title} className="rounded-3xl border border-line bg-paper p-6">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-leaf-100 text-forest">
                <benefit.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-lg font-bold text-ink">{t(locale, benefit.title)}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t(locale, benefit.text)}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="apply" className="border-y border-line bg-paper/60">
        <div className="container-x grid gap-8 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="lg:sticky lg:top-36">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">
              {locale === "ur" ? "درخواست" : "Application"}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink">
              {t(locale, "wholesaleApplyTitle")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{t(locale, "wholesaleApplyText")}</p>

            <ul className="mt-5 space-y-2.5">
              {[
                locale === "ur" ? "ہر آرڈر پر ہول سیل ریٹ" : "Wholesale rate on every order",
                locale === "ur" ? "کوئی کم از کم مقدار نہیں" : "No minimum quantity",
                locale === "ur" ? "واٹس ایپ پر مخصوص رابطہ" : "Dedicated WhatsApp contact",
                locale === "ur" ? "24 گھنٹے میں پیکنگ" : "Packing within 24 hours",
              ].map((line) => (
                <li key={line} className="flex items-center gap-2 text-sm text-ink/80">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-leaf-100 text-leaf">
                    <Check className="h-3 w-3" />
                  </span>
                  {line}
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-2xl border border-line bg-cream p-4 text-xs text-muted">
              <p className="font-semibold text-ink">{t(locale, "demoTitle")}</p>
              <p className="mt-1">
                {t(locale, "demoWholesaler")}: <span dir="ltr">bilal@bulkly.pk</span> / <span dir="ltr">Demo@12345</span>
              </p>
            </div>
          </div>

          <div>
            {!user && (
              <div className="rounded-3xl border border-line bg-paper p-6 text-center shadow-card">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-saffron-100 text-forest">
                  <BadgeCheck className="h-6 w-6" />
                </span>
                <p className="mt-4 text-sm font-semibold text-ink">{t(locale, "wholesaleLoginPrompt")}</p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Link href="/login?next=/wholesale%23apply" className="btn-primary text-xs">
                    {t(locale, "login")}
                  </Link>
                  <Link href="/register?next=/wholesale%23apply" className="btn-outline text-xs">
                    {t(locale, "createAccount")}
                  </Link>
                </div>
              </div>
            )}

            {user && status === "APPROVED" && (
              <div className="rounded-3xl border border-leaf/30 bg-leaf-100/60 p-6">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest text-saffron">
                  <BadgeCheck className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-forest">{t(locale, "applicationApproved")}</h3>
                <p className="mt-2 text-sm text-forest/80">{t(locale, "applicationApprovedText")}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href="/shop" className="btn-primary text-xs">
                    {t(locale, "shopNow")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                  <Link href="/account" className="btn-outline text-xs">
                    {t(locale, "account")}
                  </Link>
                </div>
              </div>
            )}

            {user && status === "PENDING" && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-saffron/40 bg-saffron-100/60 p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-saffron text-forest">
                    <Clock className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-forest">{t(locale, "applicationPending")}</h3>
                  <p className="mt-2 text-sm text-forest/80">{t(locale, "applicationPendingText")}</p>
                </div>
                <WholesaleForm
                  defaultBusinessName={user.businessName ?? ""}
                  defaultBusinessAddress={user.businessAddress ?? ""}
                  defaultNtn={user.ntn ?? ""}
                  defaultPhone={user.phone ?? ""}
                />
              </div>
            )}

            {user && status === "REJECTED" && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-rose/30 bg-rose-100/60 p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose text-white">
                    <XCircle className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-rose">{t(locale, "applicationRejected")}</h3>
                  <p className="mt-2 text-sm text-rose/80">{t(locale, "applicationRejectedText")}</p>
                  <a
                    href={whatsappLink("Salam! My wholesale application was not approved — can we review it?")}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-rose underline-offset-4 hover:underline"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </a>
                </div>
                <WholesaleForm
                  defaultBusinessName={user.businessName ?? ""}
                  defaultBusinessAddress={user.businessAddress ?? ""}
                  defaultNtn={user.ntn ?? ""}
                  defaultPhone={user.phone ?? ""}
                />
              </div>
            )}

            {user && status === "NONE" && (
              <WholesaleForm
                defaultBusinessAddress={user.businessAddress ?? ""}
                defaultPhone={user.phone ?? ""}
              />
            )}
          </div>
        </div>
      </section>

      <section className="container-x py-14">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">{t(locale, "faqs")}</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink">{t(locale, "wholesaleFaqTitle")}</h2>
            <p className="mt-3 text-sm text-muted">
              {locale === "ur"
                ? "مزید سوال ہو تو واٹس ایپ پر پوچھیں — ہم فوراً جواب دیتے ہیں۔"
                : "Still unsure about something? Message us on WhatsApp — a real person replies."}
            </p>
            <a
              href={whatsappLink("Salam! I have a question about wholesale at Bulkly.")}
              target="_blank"
              rel="noreferrer"
              className="btn-outline mt-5 text-xs"
            >
              <MessageCircle className="h-4 w-4" /> {t(locale, "bulkCtaWhatsapp")}
            </a>
          </div>
          <div className="space-y-2.5">
            {faqs.map((faq) => (
              <details key={faq.q} className="group rounded-2xl border border-line bg-paper p-4 open:shadow-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink">
                  {t(locale, faq.q)}
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-cream text-forest transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-xs leading-relaxed text-muted">{t(locale, faq.a)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
