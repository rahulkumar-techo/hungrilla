import React, { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

import { theme } from "@/themes";
import { Menu } from "@/features/menus";
import AddMenuBtn from "@/components/buttons/AddMenuBtn";

type Props = {
  item: Menu;
  onPress?: (item: Menu) => void;
  onCustomize?: (item: Menu) => void;
};

function RestaurantMenuCard({ item, onPress, onCustomize }: Props) {
  const available = item.isAvailable && item.stock > 0;
  const isVeg = item.vegOrNonVeg === "Veg";

  const handleCardPress = () => {
    if (onPress) {
      onPress(item);
    }
  };

  const handleCustomize = () => {
    if (onCustomize) {
      onCustomize(item);
    } else if (onPress) {
      onPress(item);
    }
  };

  return (
    <Pressable
      onPress={handleCardPress}
      style={({ pressed }) => [styles.featuredItemCard, pressed && styles.pressed]}
    >
      {/* Left Details Column */}
      <View style={styles.featuredItemLeft}>
        {/* Veg / Non-Veg Indicator Icon & Category / Bestseller Tag */}
        <View style={styles.tagRow}>
          <View
            style={[
              styles.vegIconBox,
              {
                borderColor: isVeg
                  ? theme.colors.success[500]
                  : theme.colors.danger[500],
              },
            ]}
          >
            <View
              style={[
                styles.vegIconDot,
                {
                  backgroundColor: isVeg
                    ? theme.colors.success[500]
                    : theme.colors.danger[500],
                },
              ]}
            />
          </View>

          <View style={styles.bestsellerTag}>
            <Text style={styles.bestsellerText}>
              {item.category || "Popular"}
            </Text>
          </View>
        </View>

        {/* Title & Description */}
        <Text style={styles.itemTitle} numberOfLines={2}>
          {item.name}
        </Text>
        {!!item.description && (
          <Text style={styles.itemDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        {/* Price & Add Button Row */}
        <View style={styles.itemBottomRow}>
          <Text style={styles.itemPrice}>₹{item.price}</Text>
          <AddMenuBtn
            item={item}
            available={available}
            layout="inline"
            isCustomisable={true}
            onPressCustomize={handleCustomize}
          />
        </View>
      </View>

      {/* Right: Food Image */}
      <View style={styles.featuredItemRight}>
        <Image
          source={{ uri: item.image }}
          style={styles.featuredImage}
          contentFit="cover"
          transition={150}
          cachePolicy="memory-disk"
        />
      </View>
    </Pressable>
  );
}

export default memo(RestaurantMenuCard);

const styles = StyleSheet.create({
  featuredItemCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing[3],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    gap: theme.spacing[3],
  },
  pressed: {
    opacity: 0.9,
  },
  featuredItemLeft: {
    flex: 1,
    justifyContent: "space-between",
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  vegIconBox: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  vegIconDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  bestsellerTag: {
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: theme.radius.xs,
  },
  bestsellerText: {
    fontSize: 10,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.primary[600],
  },
  itemTitle: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  itemDescription: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    lineHeight: 16,
    marginTop: 3,
  },
  itemBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: theme.spacing[2],
  },
  itemPrice: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  featuredItemRight: {
    width: 96,
    height: 96,
    borderRadius: theme.radius.md,
    overflow: "hidden",
  },
  featuredImage: {
    width: "100%",
    height: "100%",
    borderRadius: theme.radius.md,
  },
});