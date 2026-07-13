import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import { DimensionValue, Image, Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";
import Card from "./Card";

/* ─── Types ─── */
export interface ProductCardProps {
  id: string;
  image: string;
  name: string;
  restaurant: string;
  price: number;
  rating: number;
  width?: DimensionValue;
  imageHeight?: number;
  isFavorite?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  onFavoritePress?: () => void;
  onAddPress?: () => void;
}

/* ─── Constants ─── */
const DEFAULT_IMAGE_HEIGHT = 150;
const ICON_SIZE = 20;
const BUTTON_SIZE = 36;
const ADD_BUTTON_SIZE = 34;

/* ─── Sub-components ─── */
const FavoriteButton = memo(
  ({ isFavorite, onPress, disabled }: { isFavorite: boolean; onPress?: () => void; disabled?: boolean }) => (
    <Pressable
      style={styles.favoriteButton}
      onPress={onPress}
      hitSlop={8}
      disabled={disabled}
    >
      <Ionicons
        name={isFavorite ? "heart" : "heart-outline"}
        size={ICON_SIZE}
        color={isFavorite ? theme.colors.favorite : theme.colors.text.primary}
      />
    </Pressable>
  )
);
FavoriteButton.displayName = "FavoriteButton";

const AddButton = memo(
  ({ onPress, disabled }: { onPress?: () => void; disabled?: boolean }) => (
    <Pressable
      style={styles.addButton}
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
    >
      <Ionicons name="add" size={ICON_SIZE} color={theme.colors.white} />
    </Pressable>
  )
);
AddButton.displayName = "AddButton";

const RatingBadge = memo(({ rating }: { rating: number }) => (
  <View style={styles.rating}>
    <Ionicons name="star" size={14} color={theme.colors.rating} />
    <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
  </View>
));
RatingBadge.displayName = "RatingBadge";

/* ─── Main Component ─── */
function ProductCard({
  image,
  name,
  restaurant,
  price,
  rating,
  imageHeight = DEFAULT_IMAGE_HEIGHT,
  isFavorite = false,
  disabled = false,
  onPress,
  onFavoritePress,
  onAddPress,
}: ProductCardProps) {
  return (
    <Card noPadding disabled={disabled} onPress={onPress}>
      {/* Image with Favorite */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: image }}
          style={[styles.image, { height: imageHeight }]}
          resizeMode="cover"
        />
        <FavoriteButton
          isFavorite={isFavorite}
          onPress={onFavoritePress}
          disabled={disabled}
        />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text numberOfLines={1} style={styles.name}>{name}</Text>
        <Text numberOfLines={1} style={styles.restaurant}>{restaurant}</Text>

        <View style={styles.footer}>
          <RatingBadge rating={rating} />

          <View style={styles.actions}>
            <Text style={styles.price}>₹{price}</Text>
            <AddButton onPress={onAddPress} disabled={disabled} />
          </View>
        </View>
      </View>
    </Card>
  );
}

export default memo(ProductCard);
/* ─── Styles ─── */
const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
  },

  imageContainer: {
    position: "relative",
  },

  image: {
    width: "100%",
  },

  favoriteButton: {
    position: "absolute",
    top: theme.spacing[3],
    right: theme.spacing[3],
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.white,
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadow.sm,
  },

  content: {
    padding: theme.card.padding,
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

  footer: {
    marginTop: theme.spacing[3],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  ratingText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
  },

  price: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.primary[500],
  },

  addButton: {
    width: ADD_BUTTON_SIZE,
    height: ADD_BUTTON_SIZE,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
    alignItems: "center",
    justifyContent: "center",
  },
});