import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import Card from "./Card";
import { theme } from "@/themes";

interface CartItemCardProps {
  image?: string;
  name: string;
  restaurant: string;
  price: number;
  quantity: number;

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

          <View style={styles.bottom}>
            <Text style={styles.price}>
              ₹{price * quantity}
            </Text>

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
      </View>
    </Card>
  );
}

export default memo(CartItemCard);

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
    justifyContent: "space-between",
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

  bottom: {
    marginTop: theme.spacing[3],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  price: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.primary[500],
  },

  stepper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.radius.full,
    paddingHorizontal: 4,
    height: 34,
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