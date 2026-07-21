import Ionicons from "@react-native-vector-icons/ionicons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import Card from "./Card";
import { theme } from "@/themes";

interface CartItemCardProps {
  image?: string;
  name: string;
  restaurant: string;
  price: number;
  quantity: number;
  addOns?: string[];

  onIncrement?: () => void;
  onDecrement?: () => void;
  onRemove?: () => void;
}

function CartItemCard({
  image,
  name,
  restaurant,
  price,
  quantity,
  addOns,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemCardProps) {
  return (
    <Card>
      <View style={styles.container}>
        {onRemove && (
          <Pressable style={styles.removeBtn} onPress={onRemove} hitSlop={8}>
            <Ionicons
              name="close-circle"
              size={20}
              color={theme.colors.text.secondary}
            />
          </Pressable>
        )}

        <Image
          source={{ uri: image }}
          style={styles.image}
          resizeMode="cover"
        />

        <View style={styles.content}>
          <Text numberOfLines={1} style={styles.name}>
            {name}
          </Text>

          <Text numberOfLines={1} style={styles.restaurant}>
            {restaurant}
          </Text>

          <Text style={styles.price}>
            ₹{(price * quantity).toFixed(2)}
          </Text>

          {addOns && addOns.length > 0 && (
            <View style={styles.addOnsContainer}>
              {addOns.map((addOn) => (
                <View key={addOn} style={styles.addOnPill}>
                  <Text style={styles.addOnText}>{addOn}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.stepper}>
            <Pressable
              style={styles.button}
              onPress={onDecrement}
            >
              <Ionicons
                name={quantity === 1 ? "trash-outline" : "remove"}
                size={16}
                color={theme.colors.primary[500]}
              />
            </Pressable>

            <Text style={styles.quantity}>
              {quantity}
            </Text>

            <Pressable
              style={styles.button}
              onPress={onIncrement}
            >
              <Ionicons
                name="add"
                size={16}
                color={theme.colors.primary[500]}
              />
            </Pressable>
          </View>
        </View>
      </View>
    </Card>
  );
}

export default CartItemCard;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: theme.spacing[3],
  },

  removeBtn: {
    position: "absolute",
    top: -6,
    right: -6,
    zIndex: 1,
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.full,
  },

  image: {
    width: 90,
    height: 90,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.info[50],
  },

  content: {
    flex: 1,
    justifyContent: "flex-start",
  },

  name: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  restaurant: {
    marginTop: 4,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

  price: {
    marginTop: theme.spacing[3],
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },

  addOnsContainer: {
    marginTop: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },

  addOnPill: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.radius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },

  addOnText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.primary,
  },

  stepper: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.radius.full,
    paddingHorizontal: 4,
    height: 34,
    alignSelf: "flex-start",
  },

  button: {
    width: 26,
    height: 26,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
  },

  quantity: {
    minWidth: 28,
    textAlign: "center",
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
});