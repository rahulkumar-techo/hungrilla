import { useState , memo } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet } from "react-native";

import { theme } from "@/themes";
import { useCart } from "@/store/cart.store";
import CartAddedModal from "@/components/ui/CartAddedModal";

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
  const [modalVisible, setModalVisible] = useState(false);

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
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        restaurantId: item.restaurantId,
        restaurantName: item.restaurantName,
        quantity: 1,
      });
    } else if (result === "updated") {
      const current = useCart.getState().items.find((i) => i.id === item.id);
      if (current) {
        useCart.getState().setLastAddedItem(current);
      }
    }
    setModalVisible(true);
  };

  return (
    <>
      <Pressable style={styles.addBtn} onPress={handleAdd} hitSlop={8}>
        <Ionicons name="add" size={20} color={theme.colors.white} />
      </Pressable>

      <CartAddedModal
        visible={modalVisible}
        itemId={item.id}
        onClose={() => setModalVisible(false)}
      />
    </>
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
