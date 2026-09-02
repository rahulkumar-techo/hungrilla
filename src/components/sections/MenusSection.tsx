import { memo, useCallback } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FlashList, ListRenderItem } from "@shopify/flash-list";

import MenuCard from "@/components/cards/MenuCard";
import ProductCardSkeleton from "@/components/skeleton/ProductCardSkeleton";

import { theme } from "@/themes";
import { Menu } from "@/features/menus";
import { useDeviceType } from "@/hooks/useDeviceType";

/**
 * Props for the MenuSection component.
 */
interface Props {
  /** Title text displayed at the top of the section (e.g., "Popular Menus") */
  title: string;
  /** Array of menu items to display in the list/grid */
  menus: Menu[];
  /** Optional restaurant identifier for context */
  restaurantId?: string;
  /** Optional restaurant name for context */
  restaurantName?: string;
  /** Callback triggered when a menu card is pressed */
  onMenuPress?: (menu: Menu) => void;
  /** Callback triggered when the "See All" button is pressed */
  onSeeAll?: () => void;
  /** Whether the section is currently fetching data and should show loading skeletons */
  loading?: boolean;
}

// Spacing token for gaps between items
const GAP = theme.layout.cardGap;

/**
 * MenuSection Component
 *
 * Highly optimized section displaying menu cards using Shopify FlashList:
 * - Mobile devices: 1 column full-width card layout
 * - Tablet devices: 3 columns grid layout
 *
 * Includes header with title & "See All" action, loading skeletons,
 * and FlashList recycling optimizations (`estimatedItemSize`, `getItemType`, memoized callbacks).
 */
const MOBILE_SKELETONS = [1];
const TABLET_SKELETONS = [1, 2, 3];

interface MenuItemRowProps {
  item: Menu;
  isTablet: boolean;
  restaurantId?: string;
  restaurantName?: string;
  onMenuPress?: (menu: Menu) => void;
}

const MenuItemRow = memo(function MenuItemRow({
  item,
  isTablet,
  restaurantId,
  restaurantName,
  onMenuPress,
}: MenuItemRowProps) {
  const handlePress = useCallback(() => {
    onMenuPress?.(item);
  }, [item, onMenuPress]);

  return (
    <View
      style={[
        styles.itemWrapper,
        isTablet && {
          marginHorizontal: GAP / 2,
        },
      ]}
    >
      <MenuCard
        menu={item}
        restaurantId={restaurantId}
        restaurantName={restaurantName}
        onPress={handlePress}
      />
    </View>
  );
});

function MenuSection({
  title,
  menus,
  restaurantId,
  restaurantName,
  onMenuPress,
  onSeeAll,
  loading = false,
}: Props) {
  // Detect whether the current device is a tablet or mobile screen
  const { isTablet } = useDeviceType();

  // Grid layout configuration: 3 columns on tablets, 1 column on mobile
  const numColumns = isTablet ? 3 : 1;

  // Data source: dummy array during loading, actual menu list otherwise
  const listData = loading
    ? (isTablet ? TABLET_SKELETONS : MOBILE_SKELETONS)
    : menus;

  /**
   * Memoized render function for menu items & skeleton loaders.
   */
  const renderItem: ListRenderItem<Menu | any> = useCallback(
    ({ item }) => {
      if (loading) {
        return (
          <View
            style={[
              styles.itemWrapper,
              isTablet && {
                marginHorizontal: GAP / 2,
              },
            ]}
          >
            <ProductCardSkeleton />
          </View>
        );
      }

      return (
        <MenuItemRow
          item={item as Menu}
          isTablet={isTablet}
          restaurantId={restaurantId}
          restaurantName={restaurantName}
          onMenuPress={onMenuPress}
        />
      );
    },
    [loading, isTablet, restaurantId, restaurantName, onMenuPress]
  );

  /**
   * Unique key extractor for FlashList items.
   */
  const keyExtractor = useCallback(
    (item: any, index: number) =>
      loading ? `skeleton-${index}` : (item as Menu).id?.toString() ?? `menu-${index}`,
    [loading]
  );

  /**
   * Item type identifier for FlashList recycling pool optimization.
   */
  const getItemType = useCallback(
    () => (loading ? "skeleton" : "menu_card"),
    [loading]
  );

  /**
   * Separator between rows for consistent vertical spacing.
   */
  const ItemSeparator = useCallback(
    () => <View style={styles.separator} />,
    []
  );

  return (
    <View style={styles.container}>
      {/* Section Header with Title and optional 'See All' action */}
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>

        {onSeeAll && !loading && (
          <Pressable onPress={onSeeAll} hitSlop={8}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        )}
      </View>

      {/* Optimized FlashList */}
      <FlashList
        // Re-mounts FlashList when switching device layout between 1 and 3 columns
        key={`menu-flashlist-cols-${numColumns}`}
        data={listData}
        numColumns={numColumns}
        scrollEnabled={false} // Nested inside parent ScrollView; prevents nested scrolling conflicts
        getItemType={getItemType}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemSeparator}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

export default memo(MenuSection);

const styles = StyleSheet.create({
  container: {
    marginTop: theme.layout.sectionGap,
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing[4],
    marginHorizontal: 12,
  },
  title: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.md,
    color: theme.colors.text.primary,
    fontWeight: "600",
  },
  seeAll: {
    color: theme.colors.primary[500],
    fontFamily: theme.typography.family.medium,
  },
  content: {
    paddingTop: GAP / 2,
    paddingBottom: theme.spacing[6],
  },
  separator: {
    height: GAP,
  },
  itemWrapper: {
    flex: 1,
    marginHorizontal: 12,
  },
});


