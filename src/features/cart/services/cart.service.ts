import { useCart } from "@/store/cart.store";

export function useCartService() {
  return {
    addItem: useCart((s) => s.addItem),
    replaceWithNewRestaurant: useCart((s) => s.replaceWithNewRestaurant),
    updateQuantity: useCart((s) => s.updateQuantity),
    removeItem: useCart((s) => s.removeItem),
    clearCart: useCart((s) => s.clearCart),
    setLastAddedItem: useCart((s) => s.setLastAddedItem),
    clearLastAddedItem: useCart((s) => s.clearLastAddedItem),
  };
}
