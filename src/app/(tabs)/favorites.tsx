import EmptyState from "@/components/feedback/EmptyState";
import Container from "@/components/layout/Container";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import MenuCard from "@/components/cards/MenuCard";
import { useFavorites } from "@/store/favorites.store";
import { useMenus } from "@/features/menus/hooks/useMenus";
import { theme } from "@/themes";
import { FlashList } from "@shopify/flash-list";
import { ActivityIndicator, StyleSheet, View } from "react-native";

const GAP = theme.layout.cardGap;

export default function Favorites() {
  const favorites = useFavorites();
  const { data: menus = [], isLoading } = useMenus();

  const favoriteMenus = menus.filter((menu) =>
    favorites.isFavorite(String(menu.id))
  );

  return (
    <Screen>
      <ScreenHeader title="My Favorites" />

      {isLoading ? (
        <Container>
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          </View>
        </Container>
      ) : favoriteMenus.length === 0 ? (
        <Container  style={{ flex: 1 }}>
          <EmptyState
            icon="heart-outline"
            title="No favorites yet"
            description="Tap the heart icon on items you love"
          />
        </Container>
      ) : (
        <FlashList
          data={favoriteMenus}
          numColumns={2}
          
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item, index }) => (
            <View
              style={[
                styles.item,
                index % 2 === 0
                  ? { marginRight: GAP / 2 } // left column
                  : { marginLeft: GAP / 2 }, // right column
              ]}
            >
              <MenuCard menu={item} />
            </View>
          )}
          contentContainerStyle={styles.content}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: theme.spacing[10],
  },
  content: {
    paddingTop: theme.layout.cardGap / 2,
    paddingBottom: theme.spacing[6],
  },
  item: {
    flex: 1,
    marginBottom: theme.layout.cardGap,
  },
});
