// src/store/order.store.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import storage from "@/lib/storage";
import { useCart, getTotalPrice } from "@/store/cart.store";
import type { CartItem } from "@/store/cart.store";
import type { Address } from "@/store/address.store";

export type PaymentMethod = "UPI" | "Card" | "COD" | "Cash" | "Paypal" | "Apple Pay" | "Google Pay";

export const DELIVERY_FEE = 25;

export interface Order {
  id: string;
  items: CartItem[];
  address: Address;
  paymentMethod: PaymentMethod;
  deliveryFee: number;
  subtotal: number;
  total: number;
  status: "confirmed";
  createdAt: number;
}

interface OrderState {
  orders: Order[];
  placeOrder: (input: {
    address: Address;
    paymentMethod: PaymentMethod;
    deliveryFee?: number;
  }) => Order;
  clearOrders: () => void;
}

function generateId(): string {
  return `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Zustand order store with persistence.
 *
 * `placeOrder` snapshots the current cart + delivery address + payment
 * method into an order, then clears the cart.
 */
export const useOrder = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],

      placeOrder: ({ address, paymentMethod, deliveryFee = DELIVERY_FEE }) => {
        const items = useCart.getState().items;
        const subtotal = getTotalPrice(useCart.getState());
        const total = subtotal + deliveryFee;

        const order: Order = {
          id: generateId(),
          items,
          address,
          paymentMethod,
          deliveryFee,
          subtotal,
          total,
          status: "confirmed",
          createdAt: Date.now(),
        };

        set({ orders: [order, ...get().orders] });
        useCart.getState().clearCart();

        return order;
      },

      clearOrders: () => set({ orders: [] }),
    }),
    {
      name: "@app:orders",
      storage: createJSONStorage(() => storage),
    }
  )
);
