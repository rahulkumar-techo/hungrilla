import { memo, useState } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";
import { getItemCount, useCart } from "@/store/cart.store";
import CartAddedModal from "@/components/ui/CartAddedModal";

/**
 * Minimal item shape required to add something to the cart.
 */
interface CartItemData {
  id: string;
  name: string;
  price: number;
  image?: string;
  restaurantId: string;
  restaurantName: string;
}

/**
 * Visual variants:
 * - `icon`: compact circular "+" button (used inside product cards).
 * - `full`: full-width "Add To Cart" button that turns into a
 *   "- quantity +" stepper once the item is in the cart.
 */
type AddToCartVariant = "icon" | "full";

interface AddToCartButtonProps {
  item: CartItemData;
  /** Defaults to the compact icon button to preserve card behavior. */
  variant?: AddToCartVariant;
  /** Show the "Added to Cart" modal after adding (default true). */
  showModal?: boolean;
}

function AddToCartButton({
  item,
  variant = "icon",
  showModal = true,
}: AddToCartButtonProps) {
  const addItem = useCart((s) => s.addItem);
  const updateQuantity = useCart((s) => s.updateQuantity);
  // Subscribe to this item's quantity so the stepper re-renders on change.
  const quantity = useCart((s) => getItemCount(s, item.id));

  const [modalVisible, setModalVisible] = useState(false);

  // Adds the item to the cart (or increments it) and records it as the
  // last-added item so the confirmation modal can display it.
  const handleAdd = () => {
    const result = addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      restaurantId: item.restaurantId,
      restaurantName: item.restaurantName,
    });

    if (result === "added") {
      useCart.getState().setLastAddedItem({
        ...item,
        quantity: 1,
      });
    } else if (result === "updated") {
      const current = useCart.getState().items.find((i) => i.id === item.id);
      if (current) {
        useCart.getState().setLastAddedItem(current);
      }
    }

    if (showModal) {
      setModalVisible(true);
    }
  };

  // Increment the quantity of the item already in the cart.
  const handleIncrement = () => {
    updateQuantity(item.id, quantity + 1);
  };

  // Decrement the quantity; the store removes the item when it hits 0.
  const handleDecrement = () => {
    updateQuantity(item.id, quantity - 1);
  };

  // Shared confirmation modal reused by both variants.
  const modal = showModal ? (
    <CartAddedModal
      visible={modalVisible}
      itemId={item.id}
      onClose={() => setModalVisible(false)}
    />
  ) : null;

  // Compact "+" button for cards.
  if (variant === "icon") {
    return (
      <>
        <Pressable style={styles.iconBtn} onPress={handleAdd} hitSlop={8}>
          <Ionicons name="add" size={20} color={theme.colors.white} />
        </Pressable>
        {modal}
      </>
    );
  }

  // Full variant: show the stepper once the item is in the cart.
  if (quantity > 0) {
    return (
      <>
        <View style={styles.stepper}>
          <Pressable
            style={styles.stepBtn}
            onPress={handleDecrement}
            hitSlop={8}
          >
            <Ionicons
              name={quantity === 1 ? "trash-outline" : "remove"}
              size={20}
              color={theme.colors.white}
            />
          </Pressable>

          <Text style={styles.stepperQuantity}>{quantity}</Text>

          <Pressable
            style={styles.stepBtn}
            onPress={handleIncrement}
            hitSlop={8}
          >
            <Ionicons name="add" size={20} color={theme.colors.white} />
          </Pressable>
        </View>
        {modal}
      </>
    );
  }

  // Full variant, empty state: full-width "Add To Cart" button.
  return (
    <>
      <Pressable style={styles.fullBtn} onPress={handleAdd}>
        <Ionicons name="cart-outline" size={20} color={theme.colors.white} />
        <Text style={styles.fullBtnText}>Add To Cart</Text>
      </Pressable>
      {modal}
    </>
  );
}

export default memo(AddToCartButton);

const styles = StyleSheet.create({
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
    alignItems: "center",
    justifyContent: "center",
  },

  fullBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing[2],
    height: theme.button.height.lg,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
  },

  fullBtnText: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
  },

  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: theme.button.height.lg,
    paddingHorizontal: theme.spacing[2],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
  },

  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.full,
    alignItems: "center",
    justifyContent: "center",
  },

  stepperQuantity: {
    minWidth: 40,
    textAlign: "center",
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
  },
});
