import Ionicons from "@react-native-vector-icons/ionicons";
import React, { memo, useCallback, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

import AddToCartButton from "@/components/buttons/AddToCartButton";

import { useFavorites, type FavoritesState } from "@/store/favorites.store";
import { theme } from "@/themes";
import { Menu } from "@/features/menus";

/**
 * Props for the MenuCard component.
 */
export interface MenuCardProps {
  /** The menu item data object containing title, image, price, rating, etc. */
  menu: Menu;
  /** Optional restaurant identifier to attach to cart item */
  restaurantId?: string;
  /** Optional restaurant name displayed on card and passed to cart */
  restaurantName?: string;
  /** Height in pixels for the menu banner image (defaults to 150) */
  imageHeight?: number;
  /** Controlled favorite status; falls back to favorites store if undefined */
  isFavorite?: boolean;
  /** Whether interactions on the card are disabled */
  disabled?: boolean;
  /** Whether to render an 'Add to Cart' button in the card footer */
  needAddToCart?: boolean;
  /** Callback fired when the card is pressed */
  onPress?: () => void;
  /** Callback fired when the favorite heart icon is pressed */
  onFavoritePress?: () => void;
}

const HIT_SLOP_FAV = { top: 8, bottom: 8, left: 8, right: 8 } as const;

/**
 * FavoriteButton Component
 *
 * Floating circular button placed over the menu image to toggle favorite status.
 */
const FavoriteButton = memo(
  ({
    id,
    isFavorite,
    onPress,
  }: {
    id: string;
    isFavorite?: boolean;
    onPress?: () => void;
  }) => {
    const isStoreFavorite = useFavorites((s: FavoritesState) => s.itemIds.includes(id));
    const toggleFavorite = useFavorites((s) => s.toggleFavorite);

    const favorite = isFavorite ?? isStoreFavorite;
    const handlePress = onPress ?? (() => toggleFavorite(id));

    return (
      <Pressable
        hitSlop={HIT_SLOP_FAV}
        style={styles.favoriteButton}
        onPress={handlePress}
      >
        <Ionicons
          name={favorite ? "heart" : "heart-outline"}
          size={20}
          color={
            favorite
              ? theme.colors.favorite
              : theme.colors.text.primary
          }
        />
      </Pressable>
    );
  }
);

FavoriteButton.displayName = "FavoriteButton";

/**
 * MenuCard Component
 *
 * Displays a single food/menu item with:
 * - Slightly rounded border and subtle drop shadow
 * - Cover image with favorite button and Veg/Non-Veg indicator badge
 * - Title, description, category tag, rating pill, restaurant name, and price
 * - Optional 'Add to Cart' button
 */
function MenuCard({
  menu,
  restaurantId = "",
  restaurantName = "",
  imageHeight = 150,
  isFavorite,
  disabled = false,
  onPress,
  onFavoritePress,
  needAddToCart = false,
}: MenuCardProps) {
  const imageSource = React.useMemo(() => ({ uri: menu.image }), [menu.image]);
  const imageDynamicStyle = React.useMemo(
    () => [styles.image, { height: imageHeight }],
    [imageHeight]
  );

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={styles.card}
    >
      {/* Top Banner Image with Floating Badges */}
      <View style={styles.imageContainer}>
        <Image
          source={imageSource}
          alt={menu.name}
          cachePolicy="memory-disk"
          contentFit="cover"
          style={imageDynamicStyle}
          transition={0}
        />

        {/* Favorite Heart Button */}
        <FavoriteButton
          id={String(menu.id)}
          isFavorite={isFavorite}
          onPress={onFavoritePress}
        />

        {/* Veg / Non-Veg Dietary Badge */}
        <View
          style={
            menu.vegOrNonVeg === "Veg"
              ? styles.vegBadgeGreen
              : styles.vegBadgeRed
          }
        >
          <Text style={styles.vegText}>
            {menu.vegOrNonVeg}
          </Text>
        </View>
      </View>

      {/* Card Body Content */}
      <View style={styles.content}>
        {/* Item Title */}
        <Text numberOfLines={1} style={styles.name}>
          {menu.name}
        </Text>

        {/* Item Description */}
        <Text numberOfLines={1} style={styles.description}>
          {menu.description}
        </Text>

        {/* Meta Info: Category Tag & Floating Rating Badge */}
        <View style={styles.meta}>
          <Text style={styles.category}>
            {menu.category}
          </Text>

          <View style={styles.rating}>
            <Ionicons
              name="star"
              size={14}
              color={theme.colors.rating}
            />
            <Text style={styles.ratingText}>
              {menu.rating.toFixed(1)}
            </Text>
          </View>
        </View>

        {/* Optional Restaurant Label */}
        {!!restaurantName && (
          <Text numberOfLines={1} style={styles.restaurant}>
            {restaurantName}
          </Text>
        )}

        {/* Card Footer: Price & Add-To-Cart Action */}
        <View style={styles.footer}>
          <Text style={styles.price}>
            ₹{menu.price}
          </Text>
          {needAddToCart && (
            <AddToCartButton
              item={{
                id: String(menu.id),
                name: menu.name,
                image: menu.image,
                price: menu.price,
                restaurantId: menu.restaurantId || restaurantId,
                restaurantName,
              }}
            />
          )}
        </View>
      </View>
    </Pressable>
  );
}

export default memo(MenuCard);

const styles = StyleSheet.create({
  // Main Card Container: slightly rounded borders, border stroke, and subtle box shadow
  card: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.md, // 16px radius for a clean, slightly rounded look
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    overflow: "hidden", // Ensures image neatly follows rounded corners
    ...theme.shadow.sm, // Subtle elevation & drop shadow
  },

  // Image wrapper maintaining relative positioning for floating badges
  imageContainer: {
    position: "relative",
    overflow: "hidden",
    borderTopLeftRadius: theme.radius.md,
    borderTopRightRadius: theme.radius.md,
  },

  image: {
    width: "100%",
  },

  // Circular favorite button on top right of the image
  favoriteButton: {
    position: "absolute",
    top: theme.spacing[3],
    right: theme.spacing[3],
    width: 36,
    height: 36,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
    ...theme.shadow.sm,
  },

  // Veg/Non-Veg pill badge on top left of the image
  vegBadge: {
    position: "absolute",
    left: theme.spacing[3],
    top: theme.spacing[3],
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 4,
  },
  vegBadgeGreen: {
    position: "absolute",
    left: theme.spacing[3],
    top: theme.spacing[3],
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 4,
    backgroundColor: theme.colors.success[500],
  },
  vegBadgeRed: {
    position: "absolute",
    left: theme.spacing[3],
    top: theme.spacing[3],
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 4,
    backgroundColor: theme.colors.danger[500],
  },

  vegText: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xs,
  },

  // Body content padding
  content: {
    padding: theme.card.padding,
  },

  name: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  description: {
    marginTop: theme.spacing[1],
    color: theme.colors.text.secondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
  },

  meta: {
    marginTop: theme.spacing[2],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  category: {
    color: theme.colors.primary[500],
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
  },

  // Rating pill badge on right side
  rating: {
    position: "absolute",
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[1],
    backgroundColor: theme.colors.secondary[100],
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 20,
  },

  ratingText: {
    color: theme.colors.text.primary,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
  },

  restaurant: {
    marginTop: theme.spacing[2],
    color: theme.colors.text.secondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
  },

  footer: {
    marginTop: theme.spacing[3],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  price: {
    color: theme.colors.primary[500],
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
  },
});

