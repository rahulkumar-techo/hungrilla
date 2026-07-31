import { useCallback } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { theme } from "@/themes";
import { useCart } from "@/store/cart.store";

export interface CartBottomBarProps {
  onPress?: () => void;
}

export default function CartBottomBar({ onPress: onPressProp }: CartBottomBarProps) {
  const items = useCart((s) => s.items);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handlePress = useCallback(() => {
    if (onPressProp) {
      onPressProp();
    } else {
      router.push("/(customer)/(tabs)/cart");
    }
  }, [onPressProp]);

  if (totalItems === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.info}>
        <Text style={styles.count}>{totalItems} item{totalItems !== 1 ? "s" : ""}</Text>
        <Text style={styles.total}>₹{totalPrice.toFixed(2)}</Text>
      </View>
      <Pressable style={styles.button} onPress={handlePress}>
        <Text style={styles.buttonText}>View Cart</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: theme.layout.screenPadding,
    right: theme.layout.screenPadding,
    bottom: theme.spacing[4],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.full,
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border.light,
    ...theme.shadow.md,
    zIndex: theme.zIndex.toast,
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[3],
  },
  count: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  total: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },
  button: {
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[1],
  },
  buttonText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.white,
  },
});
