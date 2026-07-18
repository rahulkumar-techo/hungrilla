import { describe, it, expect, beforeEach, vi } from "vitest";
import { useCart, getTotalItems, getTotalPrice } from "@/store/cart.store";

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

const burger = {
  id: "burger-1",
  name: "Classic Burger",
  price: 120,
  image: "https://example.com/burger.jpg",
  restaurantId: "rest-1",
  restaurantName: "Burger King",
};

const fries = {
  id: "fries-1",
  name: "French Fries",
  price: 80,
  image: "https://example.com/fries.jpg",
  restaurantId: "rest-1",
  restaurantName: "Burger King",
};

const pizza = {
  id: "pizza-1",
  name: "Pepperoni Pizza",
  price: 250,
  image: "https://example.com/pizza.jpg",
  restaurantId: "rest-2",
  restaurantName: "Pizza Hut",
};

beforeEach(() => {
  useCart.setState({
    items: [],
    restaurantId: null,
    restaurantName: null,
  });
});

describe("cart.store", () => {
  describe("addItem", () => {
    it("adds a new item to an empty cart", () => {
      const result = useCart.getState().addItem(burger);
      expect(result).toBe("added");
      const items = useCart.getState().items;
      expect(items).toHaveLength(1);
      expect(items[0].id).toBe("burger-1");
      expect(items[0].quantity).toBe(1);
      expect(useCart.getState().restaurantId).toBe("rest-1");
      expect(useCart.getState().restaurantName).toBe("Burger King");
    });

    it("increments quantity when adding an existing item", () => {
      useCart.getState().addItem(burger);
      const result = useCart.getState().addItem(burger);
      expect(result).toBe("updated");
      const items = useCart.getState().items;
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(2);
    });

    it("returns restaurant_mismatch when cart has items from a different restaurant", () => {
      useCart.getState().addItem(burger);
      const result = useCart.getState().addItem(pizza);
      expect(result).toBe("restaurant_mismatch");
      const items = useCart.getState().items;
      expect(items).toHaveLength(1);
      expect(items[0].id).toBe("burger-1");
      expect(items[0].quantity).toBe(1);
    });

    it("adds item to empty cart even if restaurantId differs from previous cleared cart", () => {
      useCart.getState().addItem(burger);
      useCart.getState().clearCart();
      const result = useCart.getState().addItem(pizza);
      expect(result).toBe("added");
      expect(useCart.getState().restaurantId).toBe("rest-2");
    });
  });

  describe("replaceWithNewRestaurant", () => {
    it("replaces cart with a new restaurant item", () => {
      useCart.getState().addItem(burger);
      useCart.getState().replaceWithNewRestaurant(pizza);
      const items = useCart.getState().items;
      expect(items).toHaveLength(1);
      expect(items[0].id).toBe("pizza-1");
      expect(items[0].quantity).toBe(1);
      expect(useCart.getState().restaurantId).toBe("rest-2");
    });
  });

  describe("removeItem", () => {
    it("removes an item from the cart", () => {
      useCart.getState().addItem(burger);
      useCart.getState().removeItem("burger-1");
      expect(useCart.getState().items).toHaveLength(0);
    });

    it("clears restaurant info when the last item is removed", () => {
      useCart.getState().addItem(burger);
      useCart.getState().removeItem("burger-1");
      expect(useCart.getState().restaurantId).toBeNull();
      expect(useCart.getState().restaurantName).toBeNull();
    });

    it("keeps restaurant info when other items remain", () => {
      useCart.getState().addItem(burger);
      useCart.getState().addItem(fries);
      useCart.getState().removeItem("burger-1");
      expect(useCart.getState().items).toHaveLength(1);
      expect(useCart.getState().restaurantId).toBe("rest-1");
      expect(useCart.getState().restaurantName).toBe("Burger King");
    });
  });

  describe("updateQuantity", () => {
    it("updates the quantity of an item", () => {
      useCart.getState().addItem(burger);
      useCart.getState().updateQuantity("burger-1", 5);
      expect(useCart.getState().items[0].quantity).toBe(5);
    });

    it("removes the item when quantity is set to 0", () => {
      useCart.getState().addItem(burger);
      useCart.getState().updateQuantity("burger-1", 0);
      expect(useCart.getState().items).toHaveLength(0);
    });

    it("removes the item when quantity is set to a negative value", () => {
      useCart.getState().addItem(burger);
      useCart.getState().updateQuantity("burger-1", -1);
      expect(useCart.getState().items).toHaveLength(0);
    });
  });

  describe("clearCart", () => {
    it("clears all items and restaurant info", () => {
      useCart.getState().addItem(burger);
      useCart.getState().addItem(fries);
      useCart.getState().clearCart();
      expect(useCart.getState().items).toHaveLength(0);
      expect(useCart.getState().restaurantId).toBeNull();
      expect(useCart.getState().restaurantName).toBeNull();
    });
  });

  describe("getTotalItems", () => {
    it("returns the total number of items", () => {
      useCart.getState().addItem(burger);
      useCart.getState().addItem(burger);
      useCart.getState().addItem(fries);
      expect(getTotalItems(useCart.getState())).toBe(3);
    });

    it("returns 0 for an empty cart", () => {
      expect(getTotalItems(useCart.getState())).toBe(0);
    });
  });

  describe("getTotalPrice", () => {
    it("returns the sum of price * quantity", () => {
      useCart.getState().addItem(burger);
      useCart.getState().addItem(burger);
      useCart.getState().addItem(fries);
      expect(getTotalPrice(useCart.getState())).toBe(120 + 120 + 80);
    });

    it("returns 0 for an empty cart", () => {
      expect(getTotalPrice(useCart.getState())).toBe(0);
    });
  });
});
