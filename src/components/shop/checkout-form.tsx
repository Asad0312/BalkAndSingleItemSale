"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CreditCard,
  Loader2,
  MapPin,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { GoogleAddressPicker } from "@/components/shop/google-address-picker";
import { useI18n } from "@/components/providers/locale-provider";
import { placeOrderAction } from "@/app/actions/orders";
import { formatRs } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export type CheckoutBranch = {
  id: string;
  name: string;
  address: string;
  city: string;
  hours: string | null;
  phone: string | null;
};

export type CheckoutPaymentAccounts = {
  easypaisaName: string;
  easypaisaPhone: string;
  easypaisaEnabled: boolean;
  jazzcashName: string;
  jazzcashPhone: string;
  jazzcashEnabled: boolean;
};

export function CheckoutForm({
  branches,
  defaultName,
  defaultPhone,
  defaultEmail,
  paymentAccounts,
  googleMapsApiKey,
}: {
  branches: CheckoutBranch[];
  defaultName: string;
  defaultPhone: string;
  defaultEmail: string;
  paymentAccounts: CheckoutPaymentAccounts;
  googleMapsApiKey: string;
}) {
  const { items, ready, subtotal, savings, total, priceFor, clear } = useCart();
  const { t, locale } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState(defaultEmail);
  const [branchId, setBranchId] = useState(branches[0]?.id ?? "");
  const [fulfillment, setFulfillment] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "EASYPAISA" | "JAZZCASH">("CASH");
  const [paymentReference, setPaymentReference] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const selectedBranch = useMemo(
    () => branches.find((branch) => branch.id === branchId) ?? null,
    [branches, branchId]
  );
  const paymentOptions: ["CASH" | "EASYPAISA" | "JAZZCASH", string][] = [
    ["CASH", fulfillment === "DELIVERY" ? t("cashOnDelivery") : t("payAtPickup")],
  ];
  if (paymentAccounts.easypaisaEnabled && paymentAccounts.easypaisaPhone) {
    paymentOptions.push(["EASYPAISA", "EasyPaisa"]);
  }
  if (paymentAccounts.jazzcashEnabled && paymentAccounts.jazzcashPhone) {
    paymentOptions.push(["JAZZCASH", "JazzCash"]);
  }

  if (!ready) {
    return <div className="h-72 animate-pulse rounded-3xl bg-sand/60" />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-[2rem] border border-dashed border-line bg-paper/70 p-10 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sand text-forest">
          <ShoppingBag className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-ink">{t("cartEmpty")}</h1>
        <p className="mt-2 text-sm text-muted">{t("checkoutEmpty")}</p>
        <Link href="/shop" className="btn-primary mt-6">
          {t("continueShopping")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (
      !name.trim() ||
      !phone.trim() ||
      (fulfillment === "DELIVERY" && (!address.trim() || !city.trim()))
    ) {
      setError(t("fillAll"));
      return;
    }
    if (fulfillment === "PICKUP" && !selectedBranch) {
      setError(t("branchRequired"));
      return;
    }

    startTransition(async () => {
      const result = await placeOrderAction({
        customerName: name,
        phone,
        address,
        city,
        email,
        branchId: fulfillment === "PICKUP" ? selectedBranch!.id : "",
        fulfillment,
        paymentMethod,
        paymentReference,
        note,
        items: items.map((item) => ({ variantId: item.variantId, qty: item.qty })),
      });

      if (result.ok) {
        clear();
        router.push(`/order/${result.orderNo}?phone=${encodeURIComponent(phone.trim())}`);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
      <div className="space-y-5">
        <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-leaf-100 text-forest">
              <User className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-ink">{t("contactDetails")}</h2>
              <p className="text-xs text-muted">{t("checkoutSubtitle")}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="checkout-name">
                {t("fullName")} <span className="text-rose">*</span>
              </label>
              <input
                id="checkout-name"
                className="input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t("namePlaceholder")}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="checkout-phone">
                {t("phone")} <span className="text-rose">*</span>
              </label>
              <input
                id="checkout-phone"
                className="input"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder={t("phonePlaceholder")}
                inputMode="tel"
                required
              />
            </div>
            {fulfillment === "DELIVERY" && (
              <>
                <div className="sm:col-span-2">
                  <label className="label">{t("mapSearchLabel")}</label>
                  {googleMapsApiKey ? (
                    <GoogleAddressPicker apiKey={googleMapsApiKey} locale={locale} onSelect={({ address: selectedAddress, city: selectedCity }) => {
                      setAddress(selectedAddress);
                      if (selectedCity) setCity(selectedCity);
                    }} />
                  ) : (
                    <div className="mb-2 rounded-xl bg-sand/60 px-3 py-2 text-[11px] text-muted">
                      {t("mapApiMissing")}
                    </div>
                  )}
                  <label className="label mt-3" htmlFor="checkout-address">{t("deliveryAddress")} <span className="text-rose">*</span></label>
                  <textarea id="checkout-address" className="input resize-none" rows={2} value={address} onChange={(event) => setAddress(event.target.value)} placeholder={t("addressPlaceholder")} required />
                  {!googleMapsApiKey && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([address, city].filter(Boolean).join(", ") || "Pakistan")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex text-xs font-bold text-indigo underline-offset-4 hover:underline"
                    >
                      {t("openGoogleMaps")}
                    </a>
                  )}
                </div>
                <div>
                  <label className="label" htmlFor="checkout-city">{t("cityLabel")} <span className="text-rose">*</span></label>
                  <input id="checkout-city" className="input" value={city} onChange={(event) => setCity(event.target.value)} placeholder={t("cityLabel")} required />
                </div>
              </>
            )}
            <div className="sm:col-span-2">
              <label className="label" htmlFor="checkout-email">
                {t("email")} <span className="font-normal normal-case text-muted">({t("optional")})</span>
              </label>
              <input
                id="checkout-email"
                type="email"
                className="input"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-leaf-100 text-forest">
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-ink">{t("deliveryOrPickup")}</h2>
              <p className="text-xs text-muted">{t("chooseFulfillment")}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2">
            {([["DELIVERY", t("homeDelivery")], ["PICKUP", t("branchPickup")]] as const).map(([value, label]) => (
              <button key={value} type="button" onClick={() => setFulfillment(value)} className={cn("rounded-xl border px-3 py-3 text-sm font-bold", fulfillment === value ? "border-forest bg-leaf-100/50 text-forest" : "border-line bg-cream text-ink")}>{label}</button>
            ))}
          </div>
          {fulfillment === "DELIVERY" ? (
            <p className="mt-3 rounded-xl bg-cream px-3 py-3 text-xs text-muted">{t("deliveryConfirmNote")}</p>
          ) : <div className="mt-4 space-y-2.5">
            {branches.map((branch) => {
              const active = branch.id === branchId;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => setBranchId(branch.id)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-2xl border p-3.5 text-start transition",
                    active ? "border-forest bg-leaf-100/50" : "border-line bg-cream hover:border-leaf/40"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                      active ? "border-forest bg-forest text-cream" : "border-line bg-paper"
                    )}
                  >
                    {active && <Check className="h-3 w-3" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-ink">{branch.name}</span>
                    <span className="mt-0.5 block text-[11px] text-muted">{branch.address}</span>
                    <span className="mt-1 flex flex-wrap gap-2 text-[10px] text-muted">
                      {branch.hours && <span className="chip">{branch.hours}</span>}
                      {branch.phone && <span className="chip">{branch.phone}</span>}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>}
        </section>

        <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-leaf-100 text-forest">
              <CreditCard className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-ink">{t("paymentMethod")}</h2>
              <p className="text-xs text-muted">{t("paymentIntro")}</p>
            </div>
          </div>

          <div
            className={cn(
              "mt-5 grid gap-2",
              paymentOptions.length >= 3
                ? "sm:grid-cols-3"
                : paymentOptions.length === 2
                  ? "sm:grid-cols-2"
                  : ""
            )}
          >
            {paymentOptions.map(([method, label]) => (
              <button
                key={method}
                type="button"
                onClick={() => {
                  setPaymentMethod(method);
                  if (method === "CASH") setPaymentReference("");
                }}
                className={cn("rounded-xl border px-3 py-3 text-sm font-bold", paymentMethod === method ? "border-forest bg-leaf-100/50 text-forest" : "border-line bg-cream text-ink")}
              >
                {label}
              </button>
            ))}
          </div>

          {paymentMethod === "CASH" ? (
            <p className="mt-3 rounded-xl bg-cream px-3 py-3 text-xs text-muted">
              {fulfillment === "DELIVERY" ? t("cashOnDeliveryNote") : t("payAtPickupText")}
            </p>
          ) : (
            <div className="mt-3 rounded-xl border border-line bg-cream p-4 text-sm">
              <p className="font-bold text-ink">{paymentMethod === "EASYPAISA" ? "EasyPaisa" : "JazzCash"} account</p>
              <p className="mt-1 text-ink">{paymentMethod === "EASYPAISA" ? paymentAccounts.easypaisaName : paymentAccounts.jazzcashName}</p>
              <p className="font-bold text-forest" dir="ltr">{paymentMethod === "EASYPAISA" ? paymentAccounts.easypaisaPhone : paymentAccounts.jazzcashPhone}</p>
              <p className="mt-2 text-xs text-muted">{t("walletPaymentNote")}</p>
              <label className="label mt-3" htmlFor="payment-reference">{t("transactionIdLabel")}</label>
              <input id="payment-reference" required minLength={4} maxLength={60} className="input" value={paymentReference} onChange={(event) => setPaymentReference(event.target.value)} placeholder={t("transactionIdPlaceholder")} />
            </div>
          )}

          <div className="mt-4">
            <label className="label" htmlFor="checkout-note">
              {t("orderNote")} <span className="font-normal normal-case text-muted">({t("optional")})</span>
            </label>
            <textarea
              id="checkout-note"
              rows={3}
              className="input resize-none"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={t("orderNotePlaceholder")}
            />
          </div>
        </section>
      </div>

      <aside>
        <div className="sticky top-36 space-y-3">
          <div className="rounded-3xl border border-line bg-paper p-5">
            <h2 className="font-display text-lg font-bold text-ink">{t("orderSummary")}</h2>

            <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pe-1">
              {items.map((item) => {
                const price = priceFor(item);
                return (
                  <li key={item.variantId} className="flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{locale === "ur" ? item.nameUr : item.name}</p>
                      <p className="text-[11px] text-muted">
                        {item.variantLabel} × {item.qty}
                        {price.isWholesale && <span className="ms-1 font-semibold text-leaf">· {t("wholesale")}</span>}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold text-ink">{formatRs(price.unitPrice * item.qty)}</span>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">{t("subtotal")}</dt>
                <dd className="font-semibold text-ink">{formatRs(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">{fulfillment === "DELIVERY" ? t("deliveryInfo") : t("pickupInfo")}</dt>
                <dd className="font-semibold text-leaf">{fulfillment === "PICKUP" ? t("free") : t("confirmOnWhatsApp")}</dd>
              </div>
              {savings > 0 && (
                <div className="flex items-center justify-between rounded-xl bg-leaf-100/70 px-3 py-2">
                  <dt className="text-xs font-semibold text-forest">{t("save")}</dt>
                  <dd className="text-sm font-bold text-forest">− {formatRs(savings)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-line pt-3">
                <dt className="font-bold text-ink">{t("total")}</dt>
                <dd className="font-display text-xl font-bold text-ink">{formatRs(total)}</dd>
              </div>
            </dl>

            {error && (
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-rose-100 px-3 py-2.5 text-xs font-medium text-rose">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </p>
            )}

            <button type="submit" disabled={pending} className="btn-primary mt-4 w-full">
              {pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> {t("placingOrder")}
                </>
              ) : (
                <>
                  {t("placeOrder")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </>
              )}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10px] text-muted">
              <Truck className="h-3.5 w-3.5 text-leaf" /> {fulfillment === "DELIVERY" ? t("homeDelivery") : t("pickupAvailable")} · {paymentMethod === "CASH" ? (fulfillment === "DELIVERY" ? t("cashOnDelivery") : t("payAtPickup")) : paymentMethod}
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-saffron-100/50 px-4 py-3 text-[11px] leading-relaxed text-forest">
            <span className="font-bold">{fulfillment === "DELIVERY" ? t("homeDelivery") : selectedBranch ? selectedBranch.name : t("pickupPoint")}</span>
            {fulfillment === "PICKUP" && selectedBranch && <span className="block text-forest/70">{selectedBranch.address}</span>}
          </div>
        </div>
      </aside>
    </form>
  );
}
