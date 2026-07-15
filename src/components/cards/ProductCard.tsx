// src/components/ProductCard.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";
import { useFavorites } from "@/store/favorites.store";
import AddToCartButton from "@/components/buttons/AddToCartButton";
import Card from "./Card";

export interface ProductCardProps {
  id: string;
  image: string;
  name: string;
  restaurant: string;
  restaurantId?: string;
  price: number;
  rating: number;

  imageHeight?: number;
  isFavorite?: boolean;
  disabled?: boolean;

  onPress?: () => void;
  onFavoritePress?: () => void;
}

const FavoriteButton = memo(
  ({
    id,
    isFavorite: isFavoriteProp,
    onPress,
  }: {
    id: string;
    isFavorite?: boolean;
    onPress?: () => void;
  }) => {
    const favorites = useFavorites();
    const favorite = isFavoriteProp ?? favorites.isFavorite(id);
    const handlePress = onPress ?? (() => favorites.toggleFavorite(id));

    return (
      <Pressable style={styles.favoriteBtn} onPress={handlePress} hitSlop={8}>
        <Ionicons
          name={favorite ? "heart" : "heart-outline"}
          size={20}
          color={favorite ? theme.colors.favorite : theme.colors.text.primary}
        />
      </Pressable>
    );
  }
);
FavoriteButton.displayName = "FavoriteButton";

function ProductCard({
  id,
  image,
  name,
  restaurant,
  restaurantId = "",
  price,
  rating,
  imageHeight = 150,
  isFavorite,
  disabled = false,
  onPress,
  onFavoritePress,
}: ProductCardProps) {
  return (
    <Card noPadding disabled={disabled} onPress={onPress}>
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: image }}
          style={[styles.image, { height: imageHeight }]}
          resizeMode="cover"
        />
        <FavoriteButton
          id={id}
          isFavorite={isFavorite}
          onPress={onFavoritePress}
        />
      </View>

      <View style={styles.content}>
        <Text numberOfLines={1} style={styles.name}>{name}</Text>
        <Text numberOfLines={1} style={styles.restaurant}>{restaurant}</Text>

        <View style={styles.footer}>
          <View style={styles.rating}>
            <Ionicons name="star" size={14} color={theme.colors.rating} />
            <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
          </View>

          <View style={styles.actions}>
            <Text style={styles.price}>₹{price}</Text>
            <AddToCartButton
              item={{
                id,
                name,
                price,
                image,
                restaurantId,
                restaurantName: restaurant,
              }}
            />
          </View>
        </View>
      </View>
    </Card>
  );
}

export default memo(ProductCard);

const styles = StyleSheet.create({
  imageWrap: {
    position: "relative",
  },

  image: {
    width: "100%",
  },

  favoriteBtn: {
    position: "absolute",
    top: theme.spacing[3],
    right: theme.spacing[3],
    width: 36,
    height: 36,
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
});
