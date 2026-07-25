// src/store/address.store.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import storage from "@/lib/storage";
import type { Address } from "@/features/address/types";

/**
 * Address store with local persistence.
 *
 * Persists the currently selected delivery address so users are not
 * re-prompted on every app launch. Uses the same AsyncStorage-backed
 * storage helper used by the order store so we get the same resilience
 * (in-memory fallback when the native module is unavailable).
 */
interface AddressState {
  selectedAddress: Address | null;
  setSelectedAddress: (address: Address | null) => void;
}

export const useAddressStore = create<AddressState>()(
  persist(
    (set) => ({
      selectedAddress: null,
      setSelectedAddress: (address) => set({ selectedAddress: address }),
    }),
    {
      name: "@app:selected-address",
      storage: createJSONStorage(() => storage),
    }
  )
);

/**
 * Backwards-compatible alias so existing imports like
 * `useAddressSelection()` keep working without changes.
 */
export const useAddressSelection = useAddressStore;
