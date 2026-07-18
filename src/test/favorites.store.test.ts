import { describe, it, expect, beforeEach, vi } from "vitest";
import { useFavorites, getFavoritesCount } from "@/store/favorites.store";

vi.mock("@react-native-async-storage/async-storage", () => {
  const store = new Map<string, string>();
  return {
    default: {
      getItem: (key: string) => Promise.resolve(store.get(key) ?? null),
      setItem: (key: string, value: string) => {
        store.set(key, value);
        return Promise.resolve();
      },
      removeItem: (key: string) => {
        store.delete(key);
        return Promise.resolve();
      },
      getAllKeys: () => Promise.resolve(Array.from(store.keys())),
      clear: () => {
        store.clear();
        return Promise.resolve();
      },
    },
  };
});

beforeEach(() => {
  useFavorites.setState({
    itemIds: [],
  });
});

describe("favorites.store", () => {
  describe("toggleFavorite", () => {
    it("adds an item when it is not favorited", () => {
      useFavorites.getState().toggleFavorite("item-1");
      expect(useFavorites.getState().itemIds).toContain("item-1");
      expect(useFavorites.getState().itemIds).toHaveLength(1);
    });

    it("removes an item when it is already favorited", () => {
      useFavorites.getState().toggleFavorite("item-1");
      useFavorites.getState().toggleFavorite("item-1");
      expect(useFavorites.getState().itemIds).not.toContain("item-1");
      expect(useFavorites.getState().itemIds).toHaveLength(0);
    });

    it("does not duplicate item ids", () => {
      useFavorites.getState().toggleFavorite("item-1");
      useFavorites.getState().toggleFavorite("item-1");
      useFavorites.getState().toggleFavorite("item-1");
      expect(useFavorites.getState().itemIds).toHaveLength(1);
    });
  });

  describe("addFavorite", () => {
    it("adds a new favorite id", () => {
      useFavorites.getState().addFavorite("item-1");
      expect(useFavorites.getState().itemIds).toContain("item-1");
    });

    it("does not add duplicate ids", () => {
      useFavorites.getState().addFavorite("item-1");
      useFavorites.getState().addFavorite("item-1");
      expect(useFavorites.getState().itemIds).toHaveLength(1);
    });
  });

  describe("removeFavorite", () => {
    it("removes an existing favorite id", () => {
      useFavorites.getState().addFavorite("item-1");
      useFavorites.getState().addFavorite("item-2");
      useFavorites.getState().removeFavorite("item-1");
      expect(useFavorites.getState().itemIds).not.toContain("item-1");
      expect(useFavorites.getState().itemIds).toContain("item-2");
      expect(useFavorites.getState().itemIds).toHaveLength(1);
    });

    it("is safe when removing a non-existent id", () => {
      useFavorites.getState().addFavorite("item-1");
      useFavorites.getState().removeFavorite("item-999");
      expect(useFavorites.getState().itemIds).toContain("item-1");
      expect(useFavorites.getState().itemIds).toHaveLength(1);
    });
  });

  describe("isFavorite", () => {
    it("returns true for favorited items", () => {
      useFavorites.getState().addFavorite("item-1");
      expect(useFavorites.getState().isFavorite("item-1")).toBe(true);
    });

    it("returns false for non-favorited items", () => {
      useFavorites.getState().addFavorite("item-1");
      expect(useFavorites.getState().isFavorite("item-2")).toBe(false);
    });

    it("returns false on an empty favorites list", () => {
      expect(useFavorites.getState().isFavorite("item-1")).toBe(false);
    });
  });

  describe("clearFavorites", () => {
    it("removes all favorites", () => {
      useFavorites.getState().addFavorite("item-1");
      useFavorites.getState().addFavorite("item-2");
      useFavorites.getState().addFavorite("item-3");
      useFavorites.getState().clearFavorites();
      expect(useFavorites.getState().itemIds).toHaveLength(0);
    });
  });

  describe("getFavoritesCount", () => {
    it("returns the number of favorited items", () => {
      useFavorites.getState().addFavorite("item-1");
      useFavorites.getState().addFavorite("item-2");
      expect(getFavoritesCount(useFavorites.getState())).toBe(2);
    });

    it("returns 0 when no favorites exist", () => {
      expect(getFavoritesCount(useFavorites.getState())).toBe(0);
    });
  });
});
