import type { Metadata, Viewport } from "next";
import { Inter, Noto_Naskh_Arabic, Noto_Nastaliq_Urdu, Sora } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/providers/cart-provider";
import { LocaleProvider } from "@/components/providers/locale-provider";
import { getCurrentUser, hasWholesaleRate } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { site } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-nastaliq",
  display: "swap",
  preload: false,
});
const naskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  variable: "--font-naskh",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#0b3b2e",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const user = await getCurrentUser();

  return (
    <html
      lang={locale}
      dir={locale === "ur" ? "rtl" : "ltr"}
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${sora.variable} ${nastaliq.variable} ${naskh.variable}`}
    >
      <body className="min-h-screen bg-cream font-sans text-ink antialiased">
        <LocaleProvider locale={locale}>
          <CartProvider hasWholesaleAccount={hasWholesaleRate(user)}>{children}</CartProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
