// src/store/cart.store.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import storage from "@/lib/storage";
import { StorageKeys } from "@/lib/storageKeys";

/**
 * Represents a single item in the cart.
 */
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

/**
 * Result of adding an item to the cart.
 * - `added`: item was not in cart and was added
 * - `updated`: item already exists and quantity was incremented
 * - `restaurant_mismatch`: cart contains items from a different restaurant
 */
export type AddResult = "added" | "updated" | "restaurant_mismatch";

/**
 * Cart state interface.
 */
interface CartState {
  items: CartItem[];
  restaurantId: string | null;
  restaurantName: string | null;
  lastAddedItem: CartItem | null;
  notificationDismissed: boolean;
  showReplaceModal: boolean;
  replaceModalData: { currentRestaurant: string; newRestaurant: string } | null;
  pendingReplaceItem: Omit<CartItem, "quantity"> | null;

  // Actions
  addItem: (item: Omit<CartItem, "quantity">) => AddResult;
  replaceWithNewRestaurant: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  setLastAddedItem: (item: CartItem | null) => void;
  clearLastAddedItem: () => void;
  dismissNotification: () => void;
  setShowReplaceModal: (visible: boolean) => void;
  setReplaceModalData: (data: { currentRestaurant: string; newRestaurant: string } | null) => void;
  setPendingReplaceItem: (item: Omit<CartItem, "quantity"> | null) => void;
}

/**
 * Zustand cart store with persistence.
 *
 * Persisted keys: `items`, `restaurantId`, `restaurantName`
 * Transient keys: `lastAddedItem`, `notificationDismissed`
 */
export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      restaurantId: null,
      restaurantName: null,
      lastAddedItem: null,
      notificationDismissed: false,
      showReplaceModal: false,
      replaceModalData: null,
      pendingReplaceItem: null,

      addItem: (newItem) => {
        const { items, restaurantId } = get();
        console.log(  JSON.stringify({ newItem, items, restaurantId }, null, 2), "addItem called with");

        const hasCartRestaurant = restaurantId != null && restaurantId !== "";
        const hasNewRestaurant = newItem.restaurantId != null && newItem.restaurantId !== "";

        if (hasCartRestaurant && hasNewRestaurant && restaurantId !== newItem.restaurantId && items.length > 0) {
          return "restaurant_mismatch";
        }

        const existing = items.find((i) => i.id === newItem.id);

        if (existing) {
          set({
            items: items.map((i) =>
              i.id === newItem.id ? { ...i, quantity: i.quantity + 1 } : i
            ),
            lastAddedItem: { ...existing, quantity: existing.quantity + 1 },
            notificationDismissed: false,
          });
          return "updated";
        }

        const added = { ...newItem, quantity: 1 };

        console.log(JSON.stringify(added, null, 2), "added item in cart store");
        set({
          items: [...items, added],
          restaurantId: newItem.restaurantId,
          restaurantName: newItem.restaurantName,
          lastAddedItem: added,
          notificationDismissed: false,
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

        const updatedItem = get().items.find((i) => i.id === itemId);

        set({
          items: get().items.map((i) =>
            i.id === itemId ? { ...i, quantity } : i
          ),
          // Keep the notification in sync when quantity changes in the modal
          ...(updatedItem ? { lastAddedItem: { ...updatedItem, quantity } } : {}),
        });
      },

      clearCart: () =>
        set({
          items: [],
          restaurantId: null,
          restaurantName: null,
          lastAddedItem: null,
          notificationDismissed: false,
        }),

      setLastAddedItem: (item) => set({ lastAddedItem: item }),
      clearLastAddedItem: () => set({ lastAddedItem: null }),
      dismissNotification: () => set({ notificationDismissed: true }),
      setShowReplaceModal: (visible) => set({ showReplaceModal: visible }),
      setReplaceModalData: (data) => set({ replaceModalData: data }),
      setPendingReplaceItem: (item: Omit<CartItem, "quantity"> | null) => set({ pendingReplaceItem: item }),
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

/**
 * Calculates the total number of items in the cart
 * by summing up all item quantities.
 */
export function getTotalItems(state: CartState): number {
  return state.items.reduce((sum, i) => sum + i.quantity, 0);
}

/**
 * Calculates the total price of all items in the cart.
 */
export function getTotalPrice(state: CartState): number {
  return state.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
}

/**
 * Returns the quantity of a specific item in the cart.
 */
export function getItemCount(state: CartState, itemId: string): number {
  return state.items.find((i) => i.id === itemId)?.quantity ?? 0;
}

/**
 * Convenience hook that returns cart totals.
 */
export function useCartTotals() {
  return useCart((state) => ({
    totalItems: getTotalItems(state),
    totalPrice: getTotalPrice(state),
  }));
}
