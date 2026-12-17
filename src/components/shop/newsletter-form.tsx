"use client";

import { useState } from "react";
import { useI18n } from "@/components/providers/locale-provider";

export function NewsletterForm() {
  const { t } = useI18n();
  const [done, setDone] = useState(false);

  if (done) {
    return <p className="rounded-2xl bg-white/10 px-4 py-3 text-sm text-saffron">{t("subscribed")}</p>;
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setDone(true);
      }}
      className="flex flex-col gap-2 sm:flex-row"
    >
      <input
        type="email"
        required
        placeholder={t("newsletterPlaceholder")}
        // Browser extensions (password managers, translators, etc.) sometimes
        // inject extra attributes like data-has-listeners before hydration.
        suppressHydrationWarning
        className="h-11 min-w-0 flex-1 rounded-full border border-white/15 bg-white/10 px-4 text-sm text-cream outline-none placeholder:text-cream/50 focus:border-saffron/60"
      />
      <button type="submit" className="btn-saffron h-11 shrink-0 px-5 text-xs">
        {t("newsletterBtn")}
      </button>
    </form>
  );
}
