import Ionicons from "@react-native-vector-icons/ionicons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { useFavorites } from "@/store/favorites.store";
import Card from "./Card";
import { theme } from "@/themes";

export interface RestaurantCardProps {
  id: string;
  image: string;
  name: string;
  cuisine: string;

  rating: number;
  deliveryTime: string;
  deliveryFee: string;
  distance: string;

  isFavorite?: boolean;

  onPress?: () => void;
  onFavoritePress?: () => void;
}

export default function RestaurantCard({
  id,
  image,
  name,
  cuisine,
  rating,
  deliveryTime,
  deliveryFee,
  distance,
  isFavorite,
  onPress,
  onFavoritePress,
}: RestaurantCardProps) {
  const favorites = useFavorites();
  const favorite = isFavorite ?? favorites.isFavorite(id);
  const handleFavoritePress = onFavoritePress ?? (() => favorites.toggleFavorite(id));

  return (
    <Card
      noPadding
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: image }}
          resizeMode="cover"
          style={styles.image}
        />

        <Pressable
          style={styles.favorite}
          hitSlop={8}
          onPress={handleFavoritePress}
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
      </View>

      <View style={styles.content}>
        <Text
          numberOfLines={1}
          style={styles.name}
        >
          {name}
        </Text>

        <Text
          numberOfLines={1}
          style={styles.cuisine}
        >
          {cuisine}
        </Text>

        <View style={styles.infoRow}>
          <View style={styles.info}>
            <Ionicons
              name="star"
              size={14}
              color={theme.colors.rating}
            />
            <Text style={styles.infoText}>
              {rating.toFixed(1)}
            </Text>
          </View>

          <View style={styles.dot} />

          <Text style={styles.infoText}>
            {deliveryTime}
          </Text>

          <View style={styles.dot} />

          <Text style={styles.infoText}>
            {distance}
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.delivery}>
            <Ionicons
              name="bicycle-outline"
              size={16}
              color={theme.colors.primary[500]}
            />

            <Text style={styles.deliveryText}>
              {deliveryFee}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={18}
            color={theme.colors.text.tertiary}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing[4],
  },

  imageContainer: {
    position: "relative",
  },

  image: {
    width: "100%",
    height: 180,
  },

  favorite: {
    position: "absolute",
    top: theme.spacing[3],
    right: theme.spacing[3],
    width: 40,
    height: 40,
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
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },

  cuisine: {
    marginTop: 4,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

  infoRow: {
    marginTop: theme.spacing[3],
    flexDirection: "row",
    alignItems: "center",
  },

  info: {
    flexDirection: "row",
    alignItems: "center",
  },

  infoText: {
    marginLeft: 4,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.border.strong,
    marginHorizontal: theme.spacing[2],
  },

  footer: {
    marginTop: theme.spacing[4],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  delivery: {
    flexDirection: "row",
    alignItems: "center",
  },

  deliveryText: {
    marginLeft: 6,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.primary[500],
  },
});
