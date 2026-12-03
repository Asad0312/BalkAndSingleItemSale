import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { NewsletterForm } from "@/components/shop/newsletter-form";
import { t, localizedName, type Locale } from "@/lib/i18n";
import { site } from "@/lib/site";

type FooterCategory = { id: string; name: string; nameUr: string; slug: string };

export function Footer({ locale, categories }: { locale: Locale; categories: FooterCategory[] }) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 bg-forest text-cream">
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div className="space-y-5">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="relative grid h-10 w-10 place-items-center rounded-2xl bg-cream text-forest">
              <span className="text-lg font-black">B</span>
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-forest bg-saffron" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-xl font-bold">{site.name}</span>
              <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.18em] text-cream/50">
                {locale === "ur" ? site.taglineUr : site.tagline}
              </span>
            </span>
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-cream/65">{t(locale, "footerAbout")}</p>
          <div>
            <p className="mb-2 text-xs font-semibold text-cream/80">{t(locale, "newsletterText")}</p>
            <NewsletterForm />
          </div>
          <div className="flex gap-2">
            <a
              href={site.whatsapp ? `https://wa.me/${site.whatsapp}` : "#"}
              target="_blank"
              rel="noreferrer"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-cream transition hover:bg-saffron hover:text-forest"
              aria-label="WhatsApp"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
            <a
              href={`tel:${site.phone.replace(/\s/g, "")}`}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-cream transition hover:bg-saffron hover:text-forest"
              aria-label="Call"
            >
              <Phone className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${site.email}`}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-cream transition hover:bg-saffron hover:text-forest"
              aria-label="Email"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-saffron">{t(locale, "footerShop")}</h3>
          <ul className="space-y-2.5 text-sm text-cream/70">
            <li>
              <Link href="/shop" className="transition hover:text-cream">{t(locale, "allProducts")}</Link>
            </li>
            {categories.slice(0, 5).map((category) => (
              <li key={category.id}>
                <Link href={`/shop?category=${category.slug}`} className="transition hover:text-cream">
                  {localizedName(category, locale)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/wholesale" className="font-semibold text-saffron transition hover:text-cream">
                {t(locale, "wholesale")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-saffron">{t(locale, "footerHelp")}</h3>
          <ul className="space-y-2.5 text-sm text-cream/70">
            <li><Link href="/about" className="transition hover:text-cream">{t(locale, "about")}</Link></li>
            <li><Link href="/faqs" className="transition hover:text-cream">{t(locale, "faqs")}</Link></li>
            <li><Link href="/track-order" className="transition hover:text-cream">{t(locale, "trackOrder")}</Link></li>
            <li><Link href="/contact" className="transition hover:text-cream">{t(locale, "contact")}</Link></li>
            <li><Link href="/account" className="transition hover:text-cream">{t(locale, "account")}</Link></li>
            <li><Link href="/wishlist" className="transition hover:text-cream">{t(locale, "wishlist")}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-saffron">{t(locale, "footerContact")}</h3>
          <ul className="space-y-3 text-sm text-cream/70">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
              <span>{site.address}</span>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-cream">{site.phoneDisplay}</a>
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
              <a href={`mailto:${site.email}`} className="hover:text-cream">{site.email}</a>
            </li>
            <li className="flex gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
              <span>{site.hours}</span>
            </li>
          </ul>
          <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-3 text-xs text-cream/60">
            {t(locale, "pickupOnly")} · {t(locale, "free")} — Lahore · Karachi · Islamabad
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-[11px] text-cream/50 sm:flex-row">
          <p>© {year} {site.name}. {t(locale, "rights")}</p>
          <p>Retail + wholesale · Made in Pakistan</p>
        </div>
      </div>
    </footer>
  );
}
