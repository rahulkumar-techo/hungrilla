import Screen from "@/components/layout/Screen";
import { FlatList, StyleSheet } from "react-native";
import EmptyState from "@/components/feedback/EmptyState";
import ProductCard from "@/components/cards/ProductCard";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useFavorites } from "@/store/favorites.store";
import { products } from "../../../dummy/popular";
import { theme } from "@/themes";

export default function Favorites() {
  const favorites = useFavorites();
  const favoriteProducts = products.filter((p) => favorites.isFavorite(p.id));

  if (favoriteProducts.length === 0) {
    return (
      <Screen>
        <ScreenHeader title="My Favorites" />
        <EmptyState
          icon="heart-outline"
          title="No favorites yet"
          description="Tap the heart icon on items you love"
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="My Favorites" />
      <FlatList
        data={favoriteProducts}
        numColumns={2}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProductCard
            id={item.id}
            image={item.image}
            name={item.name}
            restaurant={item.restaurant}
            restaurantId={item.id}
            price={item.price}
            rating={item.rating}
          />
        )}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: theme.layout.cardGap,
    paddingBottom: theme.spacing[6],
  },
  row: {
    gap: theme.layout.cardGap,
  },
});
