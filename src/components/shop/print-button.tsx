"use client";

import { Printer } from "lucide-react";
import { useI18n } from "@/components/providers/locale-provider";

export function PrintButton() {
  const { t } = useI18n();
  return (
    <button type="button" onClick={() => window.print()} className="btn-outline text-xs print:hidden">
      <Printer className="h-4 w-4" /> {t("printOrder")}
    </button>
  );
}
