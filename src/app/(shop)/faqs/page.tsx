import Link from "next/link";
import { HelpCircle, MessageCircle, Truck } from "lucide-react";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { whatsappLink } from "@/lib/site";

export const metadata = { title: "FAQs" };

type Faq = { q: string; a: string };
type Group = { title: string; items: Faq[] };

export default async function FaqsPage() {
  const locale = await getLocale();
  const ur = locale === "ur";

  const groups: Group[] = [
    {
      title: ur ? "آرڈر، پک اپ اور ڈیلیوری" : "Orders, pickup & delivery",
      items: [
        {
          q: ur ? "ادائیگی کیسے ہوتی ہے؟" : "How do I pay?",
          a: ur
            ? "برانچ پک اپ پر نقد، ڈیلیوری کے وقت نقد، یا چیک آؤٹ پر دستیاب ہوں تو EasyPaisa/JazzCash سے ادائیگی کریں۔"
            : "Pay cash at branch pickup, cash on delivery, or use EasyPaisa/JazzCash if those options are enabled at checkout.",
        },
        {
          q: ur ? "آرڈر کتنی دیر میں تیار ہوتا ہے؟" : "How long does an order take?",
          a: ur
            ? "زیادہ تر آرڈر اسی دن یا اگلے کاروباری دن تیار ہو جاتے ہیں۔ ہم تیاری پر واٹس ایپ پر اطلاع بھی دیتے ہیں۔"
            : "Most orders are ready the same day or the next working day. We also message you on WhatsApp when it is ready.",
        },
        {
          q: ur ? "کیا ڈیلیوری دستیاب ہے؟" : "Is delivery available?",
          a: ur
            ? "جی ہاں — چیک آؤٹ پر ہوم ڈیلیوری چنیں اور اپنا پتہ اور شہر لکھیں۔ ڈیلیوری چارجز بھیجنے سے پہلے واٹس ایپ پر کنفرم کیے جائیں گے۔"
            : "Yes — choose home delivery at checkout and enter your address and city. Delivery charges are confirmed on WhatsApp before dispatch.",
        },
        {
          q: ur ? "آرڈر ٹریک کیسے کروں؟" : "How do I track my order?",
          a: ur
            ? "آرڈر نمبر (BLK- سے شروع) اور فون نمبر کے ساتھ ٹریک آرڈر صفحہ استعمال کریں۔"
            : "Use the Track order page with your order number (starts with BLK-) and the phone number from checkout.",
        },
      ],
    },
    {
      title: ur ? "سنگل اور بلک قیمت" : "Single & bulk pricing",
      items: [
        {
          q: ur ? "بلک ریٹ کب لگتا ہے؟" : "When does the bulk rate apply?",
          a: ur
            ? "ہر سائز پر کم از کم مقدار لکھی ہے۔ کارٹ میں وہ مقدار پوری کریں تو اس آئٹم پر خود بخود ہول سیل ریٹ لگ جاتا ہے۔"
            : "Every size lists a minimum quantity. Reach it in your cart and the wholesale rate applies to that line automatically.",
        },
        {
          q: ur ? "کیا ایک آرڈر میں ریٹیل اور بلک ملا سکتے ہیں؟" : "Can I mix retail and bulk in one order?",
          a: ur
            ? "جی ہاں۔ ہر آئٹم کی قیمت اس کی اپنی مقدار پر ہوتی ہے، اس لیے ایک ہی کارٹ میں دونوں چل سکتے ہیں۔"
            : "Yes. Each line is priced on its own quantity, so one cart can hold both a single piece and a bulk pack.",
        },
        {
          q: ur ? "ہول سیل اکاؤنٹ کیا ہے؟" : "What is a wholesale account?",
          a: ur
            ? "تصدیق شدہ کاروبار کو ہر پروڈکٹ پر ہول سیل ریٹ ملتا ہے — ایک عدد پر بھی، بغیر کم از کم مقدار کے۔"
            : "A verified business gets the wholesale rate on every product — even a single piece, with no minimum quantity.",
        },
        {
          q: ur ? "درخواست میں کیا چاہیے؟" : "What do I need to apply?",
          a: ur
            ? "کاروبار کا نام، پتہ اور فون نمبر کافی ہے۔ NTN اختیاری ہے۔ درخواست اکاؤنٹ سے جمع کی جا سکتی ہے۔"
            : "A business name, address and phone number are enough. NTN is optional. Apply from your account or the wholesale page.",
        },
      ],
    },
    {
      title: ur ? "پروڈکٹ اور اسٹاک" : "Products & stock",
      items: [
        {
          q: ur ? "اسٹاک ختم ہو تو کیا کریں؟" : "What if an item is out of stock?",
          a: ur
            ? "پروڈکٹ صفحے پر واٹس ایپ لنک ہے۔ ہمیں بتائیں، نیا اسٹاک آنے پر اطلاع دے دیں گے۔"
            : "Use the WhatsApp link on the product page. Tell us what you need and we will let you know when it is back.",
        },
        {
          q: ur ? "کیا قیمتیں تبدیل ہو سکتی ہیں؟" : "Can prices change?",
          a: ur
            ? "قیمتیں اسٹاک اور مارکیٹ کے حساب سے تبدیل ہو سکتی ہیں۔ آرڈر کے وقت جو قیمت لاک ہو جائے، وہی فائنل ہوتی ہے۔"
            : "Prices can change with stock and market rates. The price locked at order time is the price you pay.",
        },
        {
          q: ur ? "کیا خالی بوتلیں الگ ملتی ہیں؟" : "Do you sell empty bottles separately?",
          a: ur
            ? "جی ہاں — عطر کی بوتلیں، اسپرے بوتلیں، رول آن اور لیب کے لوازمات الگ بھی دستیاب ہیں۔"
            : "Yes — attar bottles, spray bottles, roll-ons and lab accessories are all sold separately.",
        },
      ],
    },
    {
      title: ur ? "اکاؤنٹ" : "Account",
      items: [
        {
          q: ur ? "اکاؤنٹ کیوں بنائیں؟" : "Why create an account?",
          a: ur
            ? "آرڈر ہسٹری، ہول سیل درخواست اور تیز چیک آؤٹ کے لیے۔ آرڈر بغیر اکاؤنٹ کے بھی ہو سکتا ہے۔"
            : "For order history, wholesale applications and faster checkout. You can still order as a guest.",
        },
        {
          q: ur ? "پاس ورڈ بھول گیا؟" : "Forgot your password?",
          a: ur
            ? "فی الحال واٹس ایپ پر رابطہ کریں۔ ہم آپ کی شناخت کی تصدیق کے بعد مدد کریں گے۔"
            : "Message us on WhatsApp for now. We will help after verifying your identity.",
        },
      ],
    },
  ];

  return (
    <div className="container-x py-10 lg:py-14">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">
          <HelpCircle className="h-3.5 w-3.5" /> {t(locale, "help")}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
          {ur ? "عام سوالات" : "Frequently asked questions"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {ur
            ? "آرڈر، ادائیگی، ہول سیل اور اسٹاک سے متعلق ہر چیز ایک جگہ۔"
            : "Everything about orders, payment, wholesale and stock in one place."}
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.55fr] lg:items-start">
        <div className="space-y-6">
          {groups.map((group) => (
            <section key={group.title}>
              <h2 className="font-display text-xl font-bold text-ink">{group.title}</h2>
              <div className="mt-3 space-y-2">
                {group.items.map((faq) => (
                  <details key={faq.q} className="group rounded-2xl border border-line bg-paper p-4 open:shadow-card">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink">
                      {faq.q}
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-cream text-forest transition group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 text-xs leading-relaxed text-muted">{faq.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="space-y-3 lg:sticky lg:top-36">
          <div className="rounded-3xl bg-forest p-6 text-cream">
            <MessageCircle className="h-6 w-6 text-saffron" />
            <h2 className="mt-3 font-display text-xl font-bold">{ur ? "جواب نہیں ملا؟" : "Didn't find your answer?"}</h2>
            <p className="mt-2 text-xs leading-relaxed text-cream/65">
              {ur
                ? "واٹس ایپ پر لکھیں — اسٹاک، ریٹ یا آرڈر کے بارے میں ایک شخص فوراً جواب دے گا۔"
                : "Message us on WhatsApp — a person will reply about stock, rates or an existing order."}
            </p>
            <a
              href={whatsappLink("Salam! I have a question not covered in the FAQs.")}
              target="_blank"
              rel="noreferrer"
              className="btn-saffron mt-4 w-full text-xs"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </div>
          <div className="rounded-3xl border border-line bg-paper p-5">
            <Truck className="h-5 w-5 text-leaf" />
            <p className="mt-3 text-xs font-semibold text-ink">{t(locale, "pickupAvailable")}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">{t(locale, "pickupAvailableText")}</p>
            <Link href="/contact" className="mt-3 inline-flex text-[11px] font-bold text-forest hover:underline">
              {t(locale, "contact")} →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
