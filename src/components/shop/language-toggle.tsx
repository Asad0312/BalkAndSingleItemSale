"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { useI18n } from "@/components/providers/locale-provider";

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { locale } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = locale === "en" ? "ur" : "en";
    document.cookie = `locale=${next};path=/;max-age=31536000;samesite=lax`;
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      className="inline-flex items-center gap-1.5 rounded-full border border-cream/20 px-3 py-1 text-xs font-semibold text-cream/90 transition hover:bg-cream/10 disabled:opacity-60"
      aria-label="Change language"
    >
      <Globe className="h-3.5 w-3.5" />
      {locale === "en" ? "اردو" : "EN"}
      {!compact && <span className="hidden sm:inline">{locale === "en" ? "" : ""}</span>}
    </button>
  );
}
