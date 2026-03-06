// src/hooks/useCartStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartStoreItem = {
  productId: string;
  variantId?: string;
  quantity: number;
};

type CartStore = {
  items: CartStoreItem[];
  itemCount: number;
  addItem: (item: CartStoreItem) => void;
  removeItem: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, variantId: string | undefined, quantity: number) => void;
  clearCart: () => void;
};

const key = (productId: string, variantId?: string) =>
  `${productId}:${variantId ?? "base"}`;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      itemCount: 0,

      addItem({ productId, variantId, quantity }) {
        const items = [...get().items];
        const idx = items.findIndex(
          (i) => key(i.productId, i.variantId) === key(productId, variantId)
        );
        if (idx >= 0) {
          items[idx] = { ...items[idx], quantity: items[idx].quantity + quantity };
        } else {
          items.push({ productId, variantId, quantity });
        }
        set({ items, itemCount: items.reduce((acc, i) => acc + i.quantity, 0) });
      },

      removeItem(productId, variantId) {
        const items = get().items.filter(
          (i) => key(i.productId, i.variantId) !== key(productId, variantId)
        );
        set({ items, itemCount: items.reduce((acc, i) => acc + i.quantity, 0) });
      },

      updateQuantity(productId, variantId, quantity) {
        if (quantity <= 0) {
          get().removeItem(productId, variantId);
          return;
        }
        const items = get().items.map((i) =>
          key(i.productId, i.variantId) === key(productId, variantId)
            ? { ...i, quantity }
            : i
        );
        set({ items, itemCount: items.reduce((acc, i) => acc + i.quantity, 0) });
      },

      clearCart() {
        set({ items: [], itemCount: 0 });
      },
    }),
    { name: "storefront-cart" }
  )
);
