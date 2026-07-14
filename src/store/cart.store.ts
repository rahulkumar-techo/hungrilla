// src/store/cart.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import storage from "@/lib/storage";
import { StorageKeys } from "@/lib/storageKeys";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  restaurantId: string;
  restaurantName: string;
  options?: Record<string, string[]>;
}

export type AddResult = "added" | "updated" | "restaurant_mismatch";

interface CartState {
  items: CartItem[];
  restaurantId: string | null;
  restaurantName: string | null;

  // Actions
  addItem: (item: Omit<CartItem, "quantity">) => AddResult;
  replaceWithNewRestaurant: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      restaurantId: null,
      restaurantName: null,

      addItem: (newItem) => {
        const { items, restaurantId } = get();

        if (restaurantId && restaurantId !== newItem.restaurantId && items.length > 0) {
          return "restaurant_mismatch";
        }

        const existing = items.find((i) => i.id === newItem.id);

        if (existing) {
          set({
            items: items.map((i) =>
              i.id === newItem.id ? { ...i, quantity: i.quantity + 1 } : i
            ),
          });
          return "updated";
        }

        set({
          items: [...items, { ...newItem, quantity: 1 }],
          restaurantId: newItem.restaurantId,
          restaurantName: newItem.restaurantName,
        });
        return "added";
      },

      replaceWithNewRestaurant: (newItem) => {
        set({
          items: [{ ...newItem, quantity: 1 }],
          restaurantId: newItem.restaurantId,
          restaurantName: newItem.restaurantName,
        });
      },

      removeItem: (itemId) => {
        const nextItems = get().items.filter((i) => i.id !== itemId);

        set({
          items: nextItems,
          ...(nextItems.length === 0 && {
            restaurantId: null,
            restaurantName: null,
          }),
        });
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }

        set({
          items: get().items.map((i) =>
            i.id === itemId ? { ...i, quantity } : i
          ),
        });
      },

      clearCart: () =>
        set({
          items: [],
          restaurantId: null,
          restaurantName: null,
        }),
    }),
    {
      name: StorageKeys.CART,
      storage: createJSONStorage(() => storage),
      partialize: (state) => ({
        items: state.items,
        restaurantId: state.restaurantId,
        restaurantName: state.restaurantName,
      }),
    }
  )
);

// ─── Derived selectors (use these in components) ───

export function getTotalItems(state: CartState): number {
  return state.items.reduce((sum, i) => sum + i.quantity, 0);
}

export function getTotalPrice(state: CartState): number {
  return state.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
}

export function getItemCount(state: CartState, itemId: string): number {
  return state.items.find((i) => i.id === itemId)?.quantity ?? 0;
}

// Convenience hook for computed values
export function useCartTotals() {
  return useCart((state) => ({
    totalItems: getTotalItems(state),
    totalPrice: getTotalPrice(state),
  }));
}