// src/store/address.store.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import storage from "@/lib/storage";

export type AddressType = "Home" | "Work" | "Other";

/**
 * A delivery address used during checkout.
 */
export interface Address {
  id: string;
  type: AddressType;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  area:string;
  isDefault?: boolean;
}

interface AddressState {
  addresses: Address[];
  selectedAddressId: string | null;

  addAddress: (data: Omit<Address, "id">) => Address;
  setSelectedAddress: (id: string) => void;
  clearSelection: () => void;
}

function generateId(): string {
  return `addr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Zustand address store with persistence.
 *
 * Holds the list of saved addresses and the address currently selected
 * for checkout, so the cart -> address -> payment flow can stay in sync
 * without routing through profile screens.
 */
export const useAddress = create<AddressState>()(
  persist(
    (set, get) => ({
      addresses: [],
      selectedAddressId: null,

      addAddress: (data) => {
        const address: Address = { ...data, id: generateId() };
        const isFirst = get().addresses.length === 0;

        set({
          addresses: [
            ...get().addresses.map((a) => ({ ...a, isDefault: false })),
            { ...address, isDefault: isFirst ? true : address.isDefault },
          ],
          selectedAddressId: address.id,
        });

        return address;
      },

      setSelectedAddress: (id) => set({ selectedAddressId: id }),

      clearSelection: () => set({ selectedAddressId: null }),
    }),
    {
      name: "@app:addresses",
      storage: createJSONStorage(() => storage),
    }
  )
);

/**
 * Convenience hook returning the address currently selected for checkout.
 */
export function useSelectedAddress(): Address | null {
  return useAddress(
    (s) => s.addresses.find((a) => a.id === s.selectedAddressId) ?? null
  );
}

/**
 * Formats an address into a single human readable line.
 */
export function formatAddress(address: Address): string {
  return `${address.street}, ${address.city}, ${address.state} - ${address.pincode}`;
}
