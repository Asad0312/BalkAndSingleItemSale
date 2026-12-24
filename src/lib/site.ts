export const site = {
  name: "ASYALE",
  nameUr: "ASYALE",
  tagline: "Single bhi. Bulk bhi.",
  taglineUr: "سنگل بھی۔ بلک بھی۔",
  description:
    "Premium fragrance oils, attars and empty bottles — buy a single piece or the whole carton at wholesale rates.",
  descriptionUr:
    "پریمیم خوشبو کے تیل، عطر اور خالی بوتلیں — ایک عدد خریدیں یا پورا کارٹن ہول سیل ریٹ پر۔",
  phone: "+92 300 111 2223",
  phoneDisplay: "0300 111 2223",
  whatsapp: "923001112223",
  email: "hello@asyale.pk",
  address: "42-C, Main Boulevard, Gulberg III, Lahore",
  city: "Lahore",
  hours: "Mon–Sat, 10:00 am – 9:00 pm",
  instagram: "https://www.instagram.com/",
  facebook: "https://www.facebook.com/",
  freePickupNote: "Free pickup in 3 cities — home delivery available.",
};

export const HOME_DELIVERY_LABEL = "Home delivery";

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function whatsappCustomerLink(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  const international = digits.startsWith("0") ? `92${digits.slice(1)}` : digits;
  return `https://wa.me/${international}?text=${encodeURIComponent(message)}`;
}

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "READY",
  "COMPLETED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800 ring-amber-200",
  CONFIRMED: "bg-sky-100 text-sky-800 ring-sky-200",
  READY: "bg-blue-100 text-blue-800 ring-blue-200",
  COMPLETED: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-700 ring-rose-200",
};
