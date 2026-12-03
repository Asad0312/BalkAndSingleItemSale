"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

export const WISHLIST_KEY = "bulkly_wishlist_v1";

export function readWishlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function WishlistButton({
  productId,
  className,
  withLabel = false,
}: {
  productId: string;
  className?: string;
  withLabel?: boolean;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(readWishlist().includes(productId));
    sync();
    window.addEventListener("wishlist-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("wishlist-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, [productId]);

  function toggle(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    const list = readWishlist();
    const next = saved ? list.filter((id) => id !== productId) : [...list, productId];
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
    setSaved(!saved);
    window.dispatchEvent(new Event("wishlist-change"));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border border-line bg-paper/90 p-2.5 text-ink shadow-sm backdrop-blur transition hover:border-rose/40 hover:text-rose",
        withLabel && "px-4 py-2.5 text-sm font-semibold",
        className
      )}
    >
      <Heart className={cn("h-4 w-4", saved && "fill-rose text-rose")} />
      {withLabel && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
