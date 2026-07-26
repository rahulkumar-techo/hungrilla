import { useCallback } from "react";
import { useCart } from "@/store/cart.store";
import type { CartItem } from "../types";

export function useAddToCart() {
  const addItem = useCart((s) => s.addItem);
  const replaceWithNewRestaurant = useCart((s) => s.replaceWithNewRestaurant);
  const setLastAddedItem = useCart((s) => s.setLastAddedItem);
  const clearLastAddedItem = useCart((s) => s.clearLastAddedItem);
  const setShowReplaceModal = useCart((s) => s.setShowReplaceModal);
  const setReplaceModalData = useCart((s) => s.setReplaceModalData);
  const setPendingReplaceItem = useCart((s) => s.setPendingReplaceItem);
  const clearCart = useCart((s) => s.clearCart);

  const isReplaceModalVisible = useCart((s) => s.showReplaceModal);

  const handleAdd = useCallback(
    (item: Omit<CartItem, "quantity">) => {
      const result = addItem(item);

      if (result === "added") {
        setLastAddedItem({ ...item, quantity: 1 });
      } else if (result === "updated") {
        const current = useCart.getState().items.find((i) => i.id === item.id);
        if (current) {
          setLastAddedItem(current);
        }
      } else if (result === "restaurant_mismatch") {
        setReplaceModalData({
          currentRestaurant: useCart.getState().restaurantName || "Current restaurant",
          newRestaurant: item.restaurantName,
        });
        setPendingReplaceItem(item);
        setShowReplaceModal(true);
      }
    },
    [addItem, setLastAddedItem, setShowReplaceModal, setReplaceModalData, setPendingReplaceItem]
  );

  const confirmReplace = useCallback(() => {
    const { pendingReplaceItem } = useCart.getState();
    if (pendingReplaceItem) {
      clearLastAddedItem();
      clearCart();
      replaceWithNewRestaurant(pendingReplaceItem);
      setLastAddedItem({ ...pendingReplaceItem, quantity: 1 });
    }
    setShowReplaceModal(false);
    setReplaceModalData(null);
    setPendingReplaceItem(null);
  }, [replaceWithNewRestaurant, setShowReplaceModal, setReplaceModalData, setPendingReplaceItem, clearLastAddedItem, clearCart, setLastAddedItem]);

  const cancelReplace = useCallback(() => {
    setShowReplaceModal(false);
    setReplaceModalData(null);
    setPendingReplaceItem(null);
  }, [setShowReplaceModal, setReplaceModalData, setPendingReplaceItem]);

  return {
    handleAdd,
    confirmReplace,
    cancelReplace,
    isReplaceModalVisible,
  };
}
