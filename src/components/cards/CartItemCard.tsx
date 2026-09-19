import Ionicons from "@react-native-vector-icons/ionicons";
import { memo, useMemo } from "react";
import { Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import Card from "./Card";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";

interface CartItemCardProps {
  image?: string;
  name: string;
  restaurantName: string;
  restaurantId?: string;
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
  restaurantName,
  restaurantId,
  price,
  quantity,
  addOns,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemCardProps) {
  const { isSmallMobile, isTablet, isDesktop } = useDeviceType();

  const imageDimension = useMemo(() => {
    if (isSmallMobile) return 74;
    if (isTablet || isDesktop) return 100;
    return 88;
  }, [isSmallMobile, isTablet, isDesktop]);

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
          style={[
            styles.image,
            { width: imageDimension, height: imageDimension },
          ]}
          resizeMode="cover"
        />

        <View style={styles.content}>
          <View style={styles.restaurantIdRow}>
            <Ionicons name="restaurant" size={13} color={theme.colors.text.secondary} />
            <Text style={styles.restaurantIdLabel}>Res ID</Text>
            <View style={styles.idBadge}>
              <Text style={styles.idText}>{restaurantId ?? "---"}</Text>
            </View>
          </View>

          <Text
            numberOfLines={1}
            style={[styles.name, isSmallMobile && styles.nameSmall]}
          >
            {name}
          </Text>

          <Text numberOfLines={1} style={styles.restaurant}>
            {restaurantName}
          </Text>
          <Text style={[styles.price, isSmallMobile && styles.priceSmall]}>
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
            <Pressable style={styles.button} onPress={onDecrement}>
              <Ionicons
                name={quantity === 1 ? "trash-outline" : "remove"}
                size={16}
                color={theme.colors.primary[500]}
              />
            </Pressable>

            <Text style={styles.quantity}>{quantity}</Text>

            <Pressable style={styles.button} onPress={onIncrement}>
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

export default memo(CartItemCard);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: theme.spacing[3],
  },
  restaurantIdRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 3,
  },
  restaurantIdLabel: {
    fontSize: 11,
    color: theme.colors.text.secondary,
    fontFamily: theme.typography.family.medium,
  },
  idBadge: {
    backgroundColor: theme.colors.surface.secondary,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  idText: {
    fontSize: 10,
    color: theme.colors.text.primary,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontWeight: "600",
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

  nameSmall: {
    fontSize: 14,
  },

  restaurant: {
    marginTop: 2,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

  price: {
    marginTop: theme.spacing[2],
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  priceSmall: {
    fontSize: 14,
  },

  addOnsContainer: {
    marginTop: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },

  addOnPill: {
    backgroundColor: theme.colors.surface.secondary,
    borderRadius: theme.radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },

  addOnText: {
    fontFamily: theme.typography.family.medium,
    fontSize: 11,
    color: theme.colors.text.primary,
  },

  stepper: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.radius.full,
    paddingHorizontal: 4,
    height: 32,
    alignSelf: "flex-start",
  },

  button: {
    width: 24,
    height: 24,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
  },

  quantity: {
    minWidth: 26,
    textAlign: "center",
    fontFamily: theme.typography.family.bold,
    fontSize: 13,
    color: theme.colors.text.primary,
  },
});
