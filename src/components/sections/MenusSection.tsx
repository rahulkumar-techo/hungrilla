import { memo, useCallback, useMemo } from "react";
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

interface MenuItemRowProps {
  item: Menu;
  isMultiColumn: boolean;
  restaurantId?: string;
  restaurantName?: string;
  onMenuPress?: () => void;
}

const MenuItemRow = memo(function MenuItemRow({
  item,
  isMultiColumn,
  restaurantId,
  restaurantName,
  onMenuPress,
}: MenuItemRowProps) {
  const handlePress = useCallback(() => {
    onMenuPress?.();
  }, [onMenuPress]);

  return (
    <View
      style={[
        styles.itemWrapper,
        isMultiColumn && {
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
  const { width, isSmallMobile, isTablet, isDesktop } = useDeviceType();

  // Compute adaptive column count: 2 cards on tablet/large screens, 1 card on mobiles
  const numColumns = useMemo(() => {
    if (width >= 600) return 2;
    return 1;
  }, [width]);

  const isMultiColumn = numColumns > 1;

  const skeletonList = useMemo(() => {
    return Array.from({ length: numColumns * 2 }, (_, i) => i + 1);
  }, [numColumns]);

  // Data source: dummy array during loading, actual menu list otherwise
  const listData = loading ? skeletonList : menus;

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
              isMultiColumn && {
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
          isMultiColumn={isMultiColumn}
          restaurantId={restaurantId}
          restaurantName={restaurantName}
          onMenuPress={() => onMenuPress?.(item as Menu)}
        />
      );
    },
    [loading, isMultiColumn, restaurantId, restaurantName, onMenuPress]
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
      <View
        style={[
          styles.header,
          isSmallMobile && styles.headerSmall,
          (isTablet || isDesktop) && styles.headerTablet,
        ]}
      >
        <Text style={styles.title}>{title}</Text>

        {onSeeAll && !loading && (
          <Pressable onPress={onSeeAll} hitSlop={8}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        )}
      </View>

      {/* Optimized FlashList with responsive column grid */}
      <FlashList
        key={`menu-flashlist-cols-${numColumns}`}
        data={listData}
        numColumns={numColumns}
        scrollEnabled={false}
        getItemType={getItemType}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemSeparator}
        contentContainerStyle={[
          styles.content,
          isMultiColumn && styles.multiColumnContent,
        ]}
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
  headerSmall: {
    marginHorizontal: 8,
    marginBottom: theme.spacing[3],
  },
  headerTablet: {
    marginHorizontal: 16,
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
  multiColumnContent: {
    paddingHorizontal: 8,
  },
  separator: {
    height: GAP,
  },
  itemWrapper: {
    flex: 1,
    marginHorizontal: 10,
  },
});
