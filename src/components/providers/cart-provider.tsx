"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/lib/cart-types";
import { effectiveUnitPrice } from "@/lib/pricing";

const STORAGE_KEY = "bulkly_cart_v1";

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  count: number;
  hasWholesaleAccount: boolean;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  remove: (variantId: string) => void;
  setQty: (variantId: string, qty: number) => void;
  clear: () => void;
  priceFor: (item: CartItem) => { unitPrice: number; priceType: "RETAIL" | "WHOLESALE"; isWholesale: boolean };
  subtotal: number;
  savings: number;
  total: number;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item.variantId === "string" && typeof item.qty === "number");
  } catch {
    return [];
  }
}

export function CartProvider({
  children,
  hasWholesaleAccount = false,
}: {
  children: React.ReactNode;
  hasWholesaleAccount?: boolean;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(readStoredCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage can be full or blocked - the cart still works for this session
    }
  }, [items, ready]);

  const add = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setItems((current) => {
      const existing = current.find((entry) => entry.variantId === item.variantId);
      if (existing) {
        const nextQty = Math.min(existing.stock, existing.qty + qty);
        return current.map((entry) =>
          entry.variantId === item.variantId ? { ...entry, ...item, qty: nextQty } : entry
        );
      }
      return [...current, { ...item, qty: Math.min(item.stock, Math.max(1, qty)) }];
    });
  }, []);

  const remove = useCallback((variantId: string) => {
    setItems((current) => current.filter((entry) => entry.variantId !== variantId));
  }, []);

  const setQty = useCallback((variantId: string, qty: number) => {
    setItems((current) =>
      current
        .map((entry) =>
          entry.variantId === variantId
            ? { ...entry, qty: Math.max(0, Math.min(entry.stock, Math.floor(qty))) }
            : entry
        )
        .filter((entry) => entry.qty > 0)
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const priceFor = useCallback(
    (item: CartItem) => effectiveUnitPrice(item, item.qty, hasWholesaleAccount),
    [hasWholesaleAccount]
  );

  const value = useMemo<CartContextValue>(() => {
    let subtotal = 0;
    let savings = 0;
    for (const item of items) {
      const price = effectiveUnitPrice(item, item.qty, hasWholesaleAccount);
      subtotal += price.unitPrice * item.qty;
      savings += (item.retailPrice - price.unitPrice) * item.qty;
    }
    return {
      items,
      ready,
      count: items.reduce((sum, item) => sum + item.qty, 0),
      hasWholesaleAccount,
      add,
      remove,
      setQty,
      clear,
      priceFor,
      subtotal,
      savings,
      total: subtotal,
    };
  }, [items, ready, hasWholesaleAccount, add, remove, setQty, clear, priceFor]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
