// src/store/favorites.store.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import storage from "@/lib/storage";
import { StorageKeys } from "@/lib/storageKeys";

/**
 * Zustand favorites store with persistence.
 *
 * Persisted key: `itemIds`
 */
export interface FavoritesState {
  itemIds: string[];

  toggleFavorite: (id: string) => void;
  addFavorite: (id: string) => void;
  removeFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  clearFavorites: () => void;
}

export const useFavorites = create<FavoritesState>()(
  persist(
    (set, get) => ({
      itemIds: [],

      toggleFavorite: (id) => {
        const exists = get().itemIds.includes(id);
        set({
          itemIds: exists
            ? get().itemIds.filter((itemId) => itemId !== id)
            : [...get().itemIds, id],
        });
      },

      addFavorite: (id) => {
        if (!get().itemIds.includes(id)) {
          set({ itemIds: [...get().itemIds, id] });
        }
      },

      removeFavorite: (id) => {
        set({ itemIds: get().itemIds.filter((itemId) => itemId !== id) });
      },

      isFavorite: (id) => get().itemIds.includes(id),

      clearFavorites: () => set({ itemIds: [] }),
    }),
    {
      name: StorageKeys.FAVORITES,
      storage: createJSONStorage(() => storage),
      partialize: (state) => ({
        itemIds: state.itemIds,
      }),
    }
  )
);

/**
 * Returns the number of favorited items.
 */
export function getFavoritesCount(state: FavoritesState): number {
  return state.itemIds.length;
}

/**
 * Convenience hook that returns the favorites count.
 */
export function useFavoritesCount() {
  return useFavorites((state) => getFavoritesCount(state));
}
