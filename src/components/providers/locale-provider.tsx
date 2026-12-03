"use client";

import { createContext, useContext, useMemo } from "react";
import { t as translate, type DictKey, type Locale } from "@/lib/i18n";

type LocaleContextValue = {
  locale: Locale;
  isUrdu: boolean;
  dir: "ltr" | "rtl";
  t: (key: DictKey, vars?: Record<string, string | number>) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      isUrdu: locale === "ur",
      dir: locale === "ur" ? "rtl" : "ltr",
      t: (key, vars) => translate(locale, key, vars),
    }),
    [locale]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useI18n must be used inside LocaleProvider");
  return context;
}
