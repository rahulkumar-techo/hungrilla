import { useMemo } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { theme } from "@/themes";
import { useCart } from "@/store/cart.store";
import CartItemCard from "@/components/cards/CartItemCard";
import { router } from "expo-router";

interface CartAddedModalProps {
  visible: boolean;
  itemId?: string;
  onClose: () => void;
}

export default function CartAddedModal({
  visible,
  itemId,
  onClose,
}: CartAddedModalProps) {
  const insets = useSafeAreaInsets();
  const items = useCart((s) => s.items);

  const cartItems = useMemo(() => {
    if (itemId) {
      return items.filter((i) => i.id === itemId);
    }
    return items;
  }, [items, itemId]);

  const totalItems = useCart((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const totalPrice = useCart((s) => s.items.reduce((sum, i) => sum + i.price * i.quantity, 0));

  const handleContinue = () => {
    onClose();
    router.push("/(tabs)/cart" as any);
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, theme.spacing[5]),
            },
          ]}
        >
          <View style={styles.handle} />

          <Text style={styles.title}>Added to Cart</Text>

          <View style={styles.list}>
            {cartItems.map((item) => (
              <CartItemCard
                key={item.id}
                image={item.image}
                name={item.name}
                restaurantName={item.restaurantName}
                restaurantId={item.restaurantId}
                price={item.price}
                quantity={item.quantity}
                onIncrement={() => useCart.getState().updateQuantity(item.id, item.quantity + 1)}
                onDecrement={() => useCart.getState().updateQuantity(item.id, item.quantity - 1)}
                onRemove={() => useCart.getState().removeItem(item.id)}
              />
            ))}
          </View>

          <View style={styles.footer}>
            <View style={styles.summary}>
              <Text style={styles.summaryLabel}>
                {totalItems} item{totalItems !== 1 ? "s" : ""} • ₹{totalPrice.toFixed(2)}
              </Text>
            </View>

            <Pressable style={styles.continueBtn} onPress={handleContinue}>
              <Text style={styles.continueText}>Continue</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "#00000066",
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheet: {
    backgroundColor: theme.colors.surface.primary,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    paddingHorizontal: theme.layout.screenPadding,
    paddingTop: theme.spacing[4],
    maxHeight: "75%",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.border.medium,
    alignSelf: "center",
    marginBottom: theme.spacing[4],
  },
  title: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[4],
  },
  list: {
    gap: theme.spacing[3],
    marginBottom: theme.spacing[4],
  },
  footer: {
    gap: theme.spacing[3],
    paddingTop: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.secondary,
  },
  continueBtn: {
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.radius.md,
    height: theme.button.height.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  continueText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.white,
  },
});
