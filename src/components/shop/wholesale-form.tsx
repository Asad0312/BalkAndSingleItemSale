"use client";

import { useActionState } from "react";
import { BadgeCheck, Loader2, Send } from "lucide-react";
import { useI18n } from "@/components/providers/locale-provider";
import { applyWholesaleAction, type WholesaleState } from "@/app/actions/wholesale";

export function WholesaleForm({
  defaultBusinessName = "",
  defaultBusinessAddress = "",
  defaultNtn = "",
  defaultPhone = "",
}: {
  defaultBusinessName?: string;
  defaultBusinessAddress?: string;
  defaultNtn?: string;
  defaultPhone?: string;
}) {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState<WholesaleState, FormData>(
    applyWholesaleAction,
    {}
  );

  return (
    <form action={formAction} className="rounded-3xl border border-line bg-paper p-5 shadow-card sm:p-7">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-saffron-100 text-forest">
          <BadgeCheck className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold text-ink">{t("wholesaleApplyTitle")}</h2>
          <p className="mt-1 text-xs text-muted">{t("wholesaleApplyText")}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="businessName">
            {t("businessName")} <span className="text-rose">*</span>
          </label>
          <input
            id="businessName"
            name="businessName"
            required
            defaultValue={defaultBusinessName}
            className="input"
            placeholder="e.g. Al-Noor Fragrances"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="businessAddress">
            {t("businessAddress")} <span className="text-rose">*</span>
          </label>
          <input
            id="businessAddress"
            name="businessAddress"
            required
            defaultValue={defaultBusinessAddress}
            className="input"
            placeholder="Shop no, market, city"
          />
        </div>
        <div>
          <label className="label" htmlFor="ntn">
            {t("ntn")} <span className="font-normal normal-case text-muted">({t("optional")})</span>
          </label>
          <input id="ntn" name="ntn" defaultValue={defaultNtn} className="input" placeholder="1234567-8" />
        </div>
        <div>
          <label className="label" htmlFor="wholesale-phone">{t("businessPhone")}</label>
          <input
            id="wholesale-phone"
            name="phone"
            defaultValue={defaultPhone}
            className="input"
            placeholder={t("phonePlaceholder")}
            inputMode="tel"
          />
        </div>
      </div>

      {state.error && (
        <p className="mt-4 rounded-xl bg-rose-100 px-3 py-2 text-xs font-medium text-rose">{state.error}</p>
      )}
      {state.success && (
        <p className="mt-4 rounded-xl bg-leaf-100 px-3 py-2 text-xs font-medium text-forest">{state.success}</p>
      )}

      <button type="submit" disabled={pending} className="btn-primary mt-5 w-full sm:w-auto">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {pending ? t("loading") : t("applyBtn")}
      </button>
    </form>
  );
}
