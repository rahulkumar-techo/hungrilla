import ProductCard from "@/components/cards/MenuCard";
import EmptyState from "@/components/feedback/EmptyState";
import Container from "@/components/layout/Container";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useFavorites } from "@/store/favorites.store";
import { theme } from "@/themes";
import { FlashList } from "@shopify/flash-list";
import { StyleSheet, View } from "react-native";
import { products } from "../../../dummy/popular";

const GAP = theme.layout.cardGap;

export default function Favorites() {
  const favorites = useFavorites();
  const favoriteProducts = products.filter((p) => favorites.isFavorite(p.id));

  if (favoriteProducts.length === 0) {
    return (
      <Screen>
        <ScreenHeader title="My Favorites" />
        <Container>
          <EmptyState
            icon="heart-outline"
            title="No favorites yet"
            description="Tap the heart icon on items you love"
          />
        </Container>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="My Favorites" />
      <FlashList
        data={favoriteProducts}
        numColumns={2}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View
            style={[
              styles.item,
              index % 2 === 0
                ? { marginRight: GAP / 2 } // left column
                : { marginLeft: GAP / 2 }, // right column
            ]}
          >
            {/* <ProductCard
              id={item.id}
              image={item.image}
              name={item.name}
              restaurant={item.restaurant}
              restaurantId={item.id}
              price={item.price}
              rating={item.rating}
            /> */}
          </View>
        )}
        contentContainerStyle={styles.content}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: theme.layout.cardGap / 2,
    paddingBottom: theme.spacing[6],
  },
  item: {
    flex: 1,
    marginBottom: theme.layout.cardGap,
  },
});
