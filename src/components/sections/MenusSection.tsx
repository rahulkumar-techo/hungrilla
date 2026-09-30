import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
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
  /** Whether the section is currently fetching initial data and should show loading skeletons */
  loading?: boolean;
  /** Optional callback to fetch more items from backend if paginated */
  onLoadMore?: () => void;
  /** Optional override for hasMore / hasNextPage if server-paginated */
  hasMore?: boolean;
  /** Optional override for loadingMore / isFetchingNextPage if server-paginated */
  loadingMore?: boolean;
}

// Spacing token for gaps between items
const GAP = theme.layout.cardGap;
const INITIAL_BATCH_SIZE = 12;
const BATCH_INCREMENT = 16;

interface MenuItemRowProps {
  item: Menu;
  isMultiColumn: boolean;
  restaurantId?: string;
  restaurantName?: string;
  onMenuPress?: (menu: Menu) => void;
}

const MenuItemRow = memo(function MenuItemRow({
  item,
  isMultiColumn,
  restaurantId,
  restaurantName,
  onMenuPress,
}: MenuItemRowProps) {
  const handlePress = useCallback(() => {
    onMenuPress?.(item);
  }, [onMenuPress, item]);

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
  onLoadMore,
  hasMore: serverHasMore,
  loadingMore: serverLoadingMore,
}: Props) {
  const { width, isSmallMobile, isTablet, isDesktop } = useDeviceType();

  // Progressive display state for smooth rendering of 100+ items
  const [displayCount, setDisplayCount] = useState(INITIAL_BATCH_SIZE);
  const [isLoadingMoreLocal, setIsLoadingMoreLocal] = useState(false);

  // Guard against onEndReached firing multiple times for the same "page"
  const onEndReachedCalledDuringMomentum = useRef(true);

  // Reset display count when menus data changes
  useEffect(() => {
    setDisplayCount(INITIAL_BATCH_SIZE);
  }, [menus.length]);

  // Compute adaptive column count: 2 cards on tablet/large screens, 1 card on mobiles
  const numColumns = useMemo(() => {
    if (width >= 600) return 2;
    return 1;
  }, [width]);

  const isMultiColumn = numColumns > 1;

  const skeletonList = useMemo(() => {
    return Array.from({ length: numColumns * 2 }, (_, i) => i + 1);
  }, [numColumns]);

  // Chunked data source: slices large dataset for instant initial paint (<50ms)
  const visibleMenus = useMemo(() => {
    if (menus.length <= INITIAL_BATCH_SIZE) return menus;
    return menus.slice(0, displayCount);
  }, [menus, displayCount]);

  const listData = loading ? skeletonList : visibleMenus;
  const hasNextPage = serverHasMore !== undefined ? serverHasMore : menus.length > displayCount;
  const isFetchingNextPage = serverLoadingMore !== undefined ? serverLoadingMore : isLoadingMoreLocal;

  const fetchNextPage = useCallback(() => {
    setIsLoadingMoreLocal(true);
    const timer = setTimeout(() => {
      if (menus.length > displayCount) {
        setDisplayCount((prev) => Math.min(prev + BATCH_INCREMENT, menus.length));
      }
      onLoadMore?.();
      setIsLoadingMoreLocal(false);
    }, 200);

    return () => clearTimeout(timer);
  }, [menus.length, displayCount, onLoadMore]);

  const handleEndReached = useCallback(() => {
    if (!onEndReachedCalledDuringMomentum.current && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
      onEndReachedCalledDuringMomentum.current = true;
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const ListFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <View style={styles.autoLoaderContainer}>
          <ActivityIndicator size="small" color={theme.colors.primary[500]} />
          <Text style={styles.autoLoaderText}>Loading more delicious options...</Text>
        </View>
      );
    }

    if (!hasNextPage && menus.length > INITIAL_BATCH_SIZE && !loading) {
      return (
        <View style={styles.endOfListContainer}>
          <View style={styles.endLine} />
          <Text style={styles.endOfListText}>You&apos;ve seen all menus ✨</Text>
          <View style={styles.endLine} />
        </View>
      );
    }

    return null;
  }, [isFetchingNextPage, hasNextPage, menus.length, loading]);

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
          onMenuPress={onMenuPress}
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

      {/* Optimized FlashList with responsive column grid and progressive windowing */}
      <FlashList
        key={`menu-flashlist-cols-${numColumns}`}
        data={listData}
        numColumns={numColumns}
        scrollEnabled={false}
        drawDistance={350}
        getItemType={getItemType}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemSeparator}
        contentContainerStyle={[
          styles.content,
          isMultiColumn && styles.multiColumnContent,
        ]}
        showsVerticalScrollIndicator={false}

        // Load in advance behavior
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        onMomentumScrollBegin={() => {
          onEndReachedCalledDuringMomentum.current = false;
        }}
        ListFooterComponent={ListFooter}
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
    paddingBottom: theme.spacing[2],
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
  autoLoaderContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    marginHorizontal: 16,
    marginBottom: theme.spacing[4],
  },
  autoLoaderText: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  endOfListContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 20,
    marginHorizontal: 24,
    marginBottom: theme.spacing[6],
  },
  endLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border.light,
  },
  endOfListText: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.tertiary,
  },
});


