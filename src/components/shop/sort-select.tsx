"use client";

import { useRouter } from "next/navigation";
import { useI18n } from "@/components/providers/locale-provider";

export function SortSelect({ value, params }: { value: string; params: Record<string, string> }) {
  const { t } = useI18n();
  const router = useRouter();

  const options = [
    { value: "newest", label: t("sortNewest") },
    { value: "featured", label: t("sortFeatured") },
    { value: "price-asc", label: t("sortPriceLow") },
    { value: "price-desc", label: t("sortPriceHigh") },
    { value: "name", label: t("sortName") },
  ];

  return (
    <label className="flex items-center gap-2 text-xs text-muted">
      <span className="hidden sm:inline">{t("sortBy")}</span>
      <select
        value={value}
        onChange={(event) => {
          const query = new URLSearchParams(params);
          query.set("sort", event.target.value);
          query.delete("page");
          const qs = query.toString();
          router.push(qs ? `/shop?${qs}` : "/shop");
        }}
        className="h-9 rounded-full border border-line bg-paper px-3 text-xs font-semibold text-ink outline-none focus:border-leaf"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
