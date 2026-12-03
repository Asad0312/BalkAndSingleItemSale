export type CartItem = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  nameUr: string;
  emoji: string;
  imageUrl?: string | null;
  variantLabel: string;
  qty: number;
  retailPrice: number;
  wholesalePrice: number;
  wholesaleMinQty: number;
  stock: number;
};
