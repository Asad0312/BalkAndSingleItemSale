import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Store,
  Truck,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { prisma } from "@/lib/prisma";
import { site, whatsappLink } from "@/lib/site";

export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const [locale, branches] = await Promise.all([
    getLocale(),
    prisma.branch.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  const ur = locale === "ur";

  return (
    <div className="container-x py-10 lg:py-14">
      <div className="max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">{t(locale, "contact")}</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
          {ur ? "ہم سے رابطہ کریں" : "Talk to a real person"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {ur
            ? "اسٹاک، ہول سیل ریٹ، پک اپ یا ڈیلیوری کے بارے میں کوئی بھی سوال — واٹس ایپ سب سے تیز ہے۔"
            : "Stock, wholesale rates, pickup or delivery questions — WhatsApp is the fastest way to reach us."}
        </p>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: MessageCircle, label: "WhatsApp", value: site.phoneDisplay, href: whatsappLink("Salam! I have a question for Bulkly.") },
          { icon: Phone, label: t(locale, "phone"), value: site.phoneDisplay, href: `tel:${site.phone.replace(/\s/g, "")}` },
          { icon: Mail, label: t(locale, "emailUs"), value: site.email, href: `mailto:${site.email}` },
          { icon: Clock, label: t(locale, "visitingHours"), value: site.hours },
        ].map((item) => {
          const inner = (
            <>
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-leaf-100 text-forest">
                <item.icon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-muted">{item.label}</p>
              <p className="mt-0.5 text-sm font-semibold text-ink">{item.value}</p>
            </>
          );
          return item.href ? (
            <a
              key={item.label}
              href={item.href}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="rounded-3xl border border-line bg-paper p-5 transition hover:border-leaf/40 hover:shadow-card"
            >
              {inner}
            </a>
          ) : (
            <div key={item.label} className="rounded-3xl border border-line bg-paper p-5">{inner}</div>
          );
        })}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section>
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-forest" />
            <h2 className="font-display text-2xl font-bold text-ink">{ur ? "پک اپ برانچیں" : "Pickup branches"}</h2>
          </div>
          <div className="mt-4 space-y-3">
            {branches.map((branch) => (
              <div key={branch.id} className="rounded-3xl border border-line bg-paper p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-leaf">{branch.city}</p>
                    <h3 className="mt-1 font-display text-lg font-bold text-ink">{branch.name}</h3>
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-muted">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {branch.address}
                    </p>
                  </div>
                  <span className="badge bg-leaf-100 text-forest">
                    <Truck className="h-3 w-3" /> {t(locale, "free")} {ur ? "پک اپ" : "pickup"}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-muted">
                  {branch.hours && <span className="chip"><Clock className="h-3 w-3" /> {branch.hours}</span>}
                  {branch.phone && (
                    <a href={`tel:${branch.phone.replace(/\s/g, "")}`} className="chip hover:border-leaf hover:text-forest">
                      <Phone className="h-3 w-3" /> {branch.phone}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="space-y-3">
          <div className="rounded-3xl bg-forest p-6 text-cream">
            <MessageCircle className="h-6 w-6 text-saffron" />
            <h2 className="mt-4 font-display text-xl font-bold">{ur ? "واٹس ایپ پر آرڈر کریں" : "Order on WhatsApp"}</h2>
            <p className="mt-2 text-xs leading-relaxed text-cream/65">
              {ur
                ? "اگر ویب سائٹ پر آرڈر کرنا مشکل ہو تو اپنی فہرست اور مقدار واٹس ایپ پر بھیج دیں۔ ہم ریٹ اور اسٹاک کی تصدیق کر کے پک اپ یا ڈیلیوری کا انتظام کر لیں گے۔"
                : "If ordering online is not convenient, send your list and quantities on WhatsApp. We confirm rates, stock and arrange pickup or delivery."}
            </p>
            <a
              href={whatsappLink("Salam! I want to place an order. Here is my list:")}
              target="_blank"
              rel="noreferrer"
              className="btn-saffron mt-5 w-full text-xs"
            >
              <MessageCircle className="h-4 w-4" /> {site.phoneDisplay}
            </a>
          </div>

          <div className="rounded-3xl border border-line bg-paper p-6">
            <h2 className="font-display text-lg font-bold text-ink">{ur ? "ہیڈ آفس" : "Head office"}</h2>
            <p className="mt-2 flex items-start gap-2 text-xs text-muted">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-leaf" /> {site.address}
            </p>
            <p className="mt-2 flex items-start gap-2 text-xs text-muted">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-leaf" /> {site.hours}
            </p>
            <p className="mt-2 flex items-start gap-2 text-xs text-muted">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-leaf" /> {site.email}
            </p>
          </div>

          <div className="rounded-3xl border border-line bg-saffron-100/60 p-5 text-xs text-forest">
            <p className="font-bold">{t(locale, "wholesale")}</p>
            <p className="mt-1 leading-relaxed text-forest/75">
              {ur
                ? "ری سیلر ہیں؟ ہول سیل اکاؤنٹ کے لیے درخواست دیں — ایک کاروباری دن میں جواب۔"
                : "Reseller? Apply for a wholesale account — reviewed within one working day."}
            </p>
            <a href="/wholesale" className="mt-3 inline-flex font-bold underline-offset-4 hover:underline">
              {t(locale, "bulkCtaApply")}
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
