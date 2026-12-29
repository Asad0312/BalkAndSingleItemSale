import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Droplets,
  Globe2,
  Heart,
  Leaf,
  Package,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { prisma } from "@/lib/prisma";
import { site } from "@/lib/site";

export const metadata = { title: "About us" };

export default async function AboutPage() {
  const [locale, productCount, categoryCount, branchCount] = await Promise.all([
    getLocale(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.category.count(),
    prisma.branch.count({ where: { isActive: true } }),
  ]);

  const ur = locale === "ur";

  const values = [
    {
      icon: Package,
      title: ur ? "ایک عدد، کوئی شرم نہیں" : "One piece? No problem",
      text: ur
        ? "ہم سمجھتے ہیں کہ ہر کوئی پورا کارٹن نہیں خریدتا۔ ایک عطر کی بوتل بھی اسی عزت سے پیک ہوتی ہے۔"
        : "Not everyone needs a carton. A single attar bottle gets packed with the same care as a wholesale order.",
    },
    {
      icon: BadgeCheck,
      title: ur ? "ایماندار قیمت" : "Honest pricing",
      text: ur
        ? "بلک ریٹ چھپا ہوا نہیں — ہر پروڈکٹ پر لکھا ہے کہ کتنی مقدار پر ریٹ بدلے گا۔"
        : "The bulk rate is never hidden. Every product lists the exact quantity where the price drops.",
    },
    {
      icon: ShieldCheck,
      title: ur ? "معیار پہلے" : "Quality first",
      text: ur
        ? "تیل اور بوتلیں پیکنگ سے پہلے چیک ہوتی ہیں۔ خراب بیچ آپ تک نہیں جاتا۔"
        : "Oils and bottles are checked before packing. A bad batch never reaches your counter.",
    },
    {
      icon: Heart,
      title: ur ? "انسانی رابطہ" : "Real people",
      text: ur
        ? "واٹس ایپ پر کوئی بوٹ نہیں — اسٹاک، کوٹیشن اور آرڈر پر ایک شخص جواب دیتا ہے۔"
        : "No bots on WhatsApp. A person replies about stock, quotes and orders — usually within minutes.",
    },
  ];

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line bg-forest text-cream">
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-10" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-saffron/20 blur-3xl" />
        <div className="container-x relative grid gap-10 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
          <div>
            <span className="badge bg-saffron text-forest">
              <Sparkles className="h-3.5 w-3.5" /> {ur ? "ہماری کہانی" : "Our story"}
            </span>
            <h1 className="mt-4 max-w-2xl font-display text-4xl font-bold leading-[1.05] sm:text-5xl">
              {ur ? (
                <>ایک دکان جو سنگل اور بلک، دونوں کو سنجیدگی سے لیتی ہے۔</>
              ) : (
                <>A store that takes single pieces and bulk orders equally seriously.</>
              )}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-cream/70">
              {ur
                ? "ASYALE کی شروعات ایک سادہ مایوسی سے ہوئی: ہول سیلر صرف کارٹن بیچتے تھے اور ریٹیل دکانوں پر بلک ریٹ ملتا ہی نہیں تھا۔ ہم نے دونوں کو ایک ہی کارٹ میں ڈال دیا۔"
                : "ASYALE started from a simple frustration: wholesalers only wanted cartons, and retail shops never offered a bulk rate. So we put both in the same cart."}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-saffron px-6">
                {t(locale, "shopNow")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/wholesale"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/25 px-6 py-3 text-sm font-semibold text-cream transition hover:bg-cream/10"
              >
                {t(locale, "bulkCtaApply")}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { value: `${productCount}+`, label: t(locale, "heroStatProducts"), icon: Package },
              { value: String(categoryCount), label: t(locale, "category"), icon: Leaf },
              { value: String(branchCount), label: t(locale, "heroStatCities"), icon: Store },
              { value: "1", label: ur ? "عدد سے ہول سیل" : "piece wholesale", icon: BadgeCheck },
            ].map((stat) => (
              <div key={stat.label} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <stat.icon className="h-5 w-5 text-saffron" />
                <p className="mt-4 font-display text-3xl font-bold">{stat.value}</p>
                <p className="mt-1 text-[11px] text-cream/55">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-14">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#e3f3fd] via-white to-[#fdf5dc] p-8">
            <div className="dot-grid absolute inset-0 opacity-40" />
            <div className="relative flex flex-col items-center text-center">
              <span className="text-8xl" role="img" aria-label="Fragrance">🌿</span>
              <p className="mt-6 font-display text-2xl font-bold text-forest">Oils · Attars · Bottles</p>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-forest/60">
                {ur
                  ? "خوشبو کے تیل، عطر، خالی بوتلیں اور لیب کے لوازمات — ایک ہی جگہ۔"
                  : "Fragrance oils, attars, empty bottles and lab accessories — all under one roof."}
              </p>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">{ur ? "ہمارا طریقہ" : "How we work"}</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
              {ur ? "سنگل اور بلک ایک ہی شیلف پر" : "Single and bulk on the same shelf"}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {ur
                ? "ہمارے پاس الگ ہول سیل گودام یا چھپا ہوا ریٹ لسٹ نہیں۔ جو ریٹ آپ آن لائن دیکھتے ہیں، وہی برانچ پر ملتا ہے۔ مقدار بڑھائیں تو قیمت خود کم ہو جاتی ہے۔"
                : "There is no separate wholesale warehouse or secret rate list. The price you see online is the price at the branch. Increase the quantity and the price drops on its own."}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {ur
                ? "تصدیق شدہ کاروبار کے لیے ہول سیل اکاؤنٹ ہے — انہیں ایک عدد پر بھی ہول سیل ریٹ ملتا ہے، تاکہ ری سیلر اپنی مرضی سے چھوٹے آرڈر بھی کر سکے۔"
                : "Verified businesses get a wholesale account — they pay the wholesale rate even on a single piece, so resellers can order as small as they need."}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { icon: Building2, text: ur ? "کراچی پک اپ برانچ" : "Karachi pickup branch" },
                { icon: Droplets, text: ur ? "100+ خوشبوئیں" : "100+ fragrance options" },
                { icon: Users, text: ur ? "ری سیلر اور انفرادی گاہک" : "Resellers & walk-in buyers" },
                { icon: Globe2, text: ur ? "پاکستان بھر میں شپنگ (جلد)" : "Nationwide shipping (soon)" },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-2.5 rounded-2xl border border-line bg-paper px-4 py-3 text-xs font-semibold text-ink">
                  <item.icon className="h-4 w-4 text-leaf" /> {item.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper/60">
        <div className="container-x py-14">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <div key={value.title} className="rounded-3xl border border-line bg-cream p-6">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest text-saffron">
                  <value.icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-display text-lg font-bold text-ink">{value.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-14">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[2rem] border border-line bg-saffron-100/60 p-7 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">{site.name} — {ur ? site.taglineUr : site.tagline}</h2>
            <p className="mt-2 max-w-lg text-sm text-muted">{t(locale, "footerAbout")}</p>
          </div>
          <Link href="/contact" className="btn-primary shrink-0 text-xs">
            {t(locale, "contact")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </section>
    </div>
  );
}
