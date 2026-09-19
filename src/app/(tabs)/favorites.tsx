import { useCallback, useMemo } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { Image as ExpoImage } from "expo-image";

import MenuCard from "@/components/cards/MenuCard";
import EmptyState from "@/components/feedback/EmptyState";
import Container from "@/components/layout/Container";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useMenus } from "@/features/menus/hooks/useMenus";
import { useFavorites } from "@/store/favorites.store";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";

const GAP = theme.layout.cardGap;

export default function Favorites() {
  const router = useRouter();
  const favorites = useFavorites();
  const { data: menus = [], isLoading } = useMenus();
  const { width } = useDeviceType();

  const favoriteMenus = useMemo(
    () => menus.filter((menu) => favorites.isFavorite(String(menu.id))),
    [menus, favorites]
  );

  const numColumns = useMemo(() => {
    if (width >= 600) return 2;
    return 1;
  }, [width]);

  const handleMenuPress = useCallback(
    (item: (typeof favoriteMenus)[number]) => {
      if (item.image) {
        void ExpoImage.prefetch(item.image, "memory-disk");
      }
      router.push(`/menu/${String(item.id)}` as any);
    },
    [router]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: (typeof favoriteMenus)[number]; index: number }) => {
      const isFirstInRow = index % numColumns === 0;
      const isLastInRow = (index + 1) % numColumns === 0;

      return (
        <View
          style={[
            styles.item,
            numColumns > 1 && {
              paddingLeft: isFirstInRow ? 0 : GAP / 2,
              paddingRight: isLastInRow ? 0 : GAP / 2,
            },
          ]}
        >
          <MenuCard menu={item} onPress={() => handleMenuPress(item)} />
        </View>
      );
    },
    [numColumns, handleMenuPress]
  );

  return (
    <Screen scroll={false}>
      <ScreenHeader title="My Favorites" />

      {isLoading ? (
        <Container>
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          </View>
        </Container>
      ) : favoriteMenus.length === 0 ? (
        <Container style={{ flex: 1 }}>
          <EmptyState
            icon="heart-outline"
            title="No favorites yet"
            description="Tap the heart icon on items you love"
          />
        </Container>
      ) : (
        <FlashList
          key={`fav-flashlist-cols-${numColumns}`}
          data={favoriteMenus}
          numColumns={numColumns}
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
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
    paddingHorizontal: theme.layout.screenPadding,
    paddingTop: theme.layout.cardGap / 2,
    paddingBottom: theme.spacing[12],
  },
  item: {
    flex: 1,
    marginBottom: theme.layout.cardGap,
  },
});
