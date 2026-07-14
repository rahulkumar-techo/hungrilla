import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import { Pressable, StyleSheet } from "react-native";

import { theme } from "@/themes";
import { useCart } from "@/store/cart.store";
import { router } from "expo-router";

interface CartItemData {
  id: string;
  name: string;
  price: number;
  image?: string;
  restaurantId: string;
  restaurantName: string;
}

interface AddToCartButtonProps {
  item: CartItemData;
}

function AddToCartButton({ item }: AddToCartButtonProps) {
  const { addItem } = useCart();

  const handleAdd = () => {
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      restaurantId: item.restaurantId,
      restaurantName: item.restaurantName,
    });

    router.push("/(tabs)/cart")

  };

  return (
    <Pressable style={styles.addBtn} onPress={handleAdd} hitSlop={8}>
      <Ionicons name="add" size={20} color={theme.colors.white} />
    </Pressable>
  );
}

export default memo(AddToCartButton);

const styles = StyleSheet.create({
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
    alignItems: "center",
    justifyContent: "center",
  },
});
