import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

import AddToCartButton from "@/components/buttons/AddToCartButton";

import { useFavorites } from "@/store/favorites.store";
import { theme } from "@/themes";
import { Menu } from "@/features/menus";
import Card from "./Card";

export interface MenuCardProps {
  menu: Menu;
  restaurantId?: string;
  restaurantName?: string;
  imageHeight?: number;
  isFavorite?: boolean;
  disabled?: boolean;
  needAddToCart?: boolean;
  onPress?: () => void;
  onFavoritePress?: () => void;
}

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
    const favorites = useFavorites();

    const favorite = isFavorite ?? favorites.isFavorite(id);
    const handlePress = onPress ?? (() => favorites.toggleFavorite(id));

    return (
      <Pressable
        hitSlop={8}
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

function MenuCard({
  menu,
  restaurantId = "",
  restaurantName = "",
  imageHeight = 150,
  isFavorite,
  disabled = false,
  onPress,
  onFavoritePress,
  needAddToCart=false
}: MenuCardProps) {
  return (
    <Card noPadding disabled={disabled} onPress={onPress}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: menu.image }}
          alt={menu.name}
          cachePolicy="memory-disk"
          contentFit="cover"
          style={[styles.image, { height: imageHeight }]}
          transition={120}
        />

        <FavoriteButton
          id={String(menu.id)}
          isFavorite={isFavorite}
          onPress={onFavoritePress}
        />

        <View
          style={[
            styles.vegBadge,
            {
              backgroundColor:
                menu.vegOrNonVeg === "Veg"
                  ? theme.colors.success[500]
                  : theme.colors.danger[500],
            },
          ]}
        >
          <Text style={styles.vegText}>
            {menu.vegOrNonVeg}
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text numberOfLines={1} style={styles.name}>
          {menu.name}
        </Text>

        <Text numberOfLines={1} style={styles.description}>
          {menu.description}
        </Text>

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

        {!!restaurantName && (
          <Text numberOfLines={1} style={styles.restaurant}>
            {restaurantName}
          </Text>
        )}

        <View style={styles.footer}>
          <Text style={styles.price}>
            ₹{menu.price}
          </Text>
          {
            needAddToCart &&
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
          }
        </View>
      </View>
    </Card>
  );
}

export default memo(MenuCard);

const styles = StyleSheet.create({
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
    width: 36,
    height: 36,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
    ...theme.shadow.sm,
  },

  vegBadge: {
    position: "absolute",
    left: theme.spacing[3],
    top: theme.spacing[3],
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 4,
  },

  vegText: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xs,
  },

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

  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[1],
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
