export type PriceableVariant = {
  retailPrice: number;
  wholesalePrice: number;
  wholesaleMinQty: number;
};

export type AppliedPrice = {
  unitPrice: number;
  priceType: "RETAIL" | "WHOLESALE";
  isWholesale: boolean;
};

/**
 * The single source of truth for pricing.
 * A wholesale account always gets the wholesale rate. Everyone else gets it
 * automatically once their quantity reaches the product's minimum.
 */
export function effectiveUnitPrice(
  variant: PriceableVariant,
  qty: number,
  hasWholesaleAccount: boolean
): AppliedPrice {
  const isWholesale = hasWholesaleAccount || qty >= variant.wholesaleMinQty;
  return {
    unitPrice: isWholesale ? variant.wholesalePrice : variant.retailPrice,
    priceType: isWholesale ? "WHOLESALE" : "RETAIL",
    isWholesale,
  };
}

export function savingsPercent(variant: PriceableVariant) {
  if (variant.retailPrice <= 0) return 0;
  return Math.max(0, Math.round((1 - variant.wholesalePrice / variant.retailPrice) * 100));
}

export type DiscountBadge =
  | { kind: "auto"; percent: number }
  | { kind: "custom"; text: string }
  | null;

/**
 * Product badge override:
 * - null/undefined => automatic discount percentage
 * - "" => hide the badge
 * - any other text => show the admin's custom badge text
 */
export function resolveDiscountBadge(
  badge: string | null | undefined,
  variants: PriceableVariant[]
): DiscountBadge {
  if (badge === "") return null;
  if (typeof badge === "string" && badge.trim()) {
    return { kind: "custom", text: badge.trim() };
  }
  const percent = variants.length
    ? Math.max(...variants.map((variant) => savingsPercent(variant)))
    : 0;
  return percent > 0 ? { kind: "auto", percent } : null;
}

const nf = new Intl.NumberFormat("en-PK");

export function formatRs(amount: number) {
  return `Rs ${nf.format(Math.max(0, Math.round(amount)))}`;
}

export function formatNumber(amount: number) {
  return nf.format(amount);
}
