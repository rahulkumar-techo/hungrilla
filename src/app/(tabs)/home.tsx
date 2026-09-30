import { Image as ExpoImage } from "expo-image";
import { useRouter } from "expo-router";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  UIManager,
  View,
} from "react-native";
import { FlashList, ListRenderItem } from "@shopify/flash-list";
import type { BottomSheetModal } from "@gorhom/bottom-sheet";
import { Edge, useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import CategorySlider, { Category } from "@/components/sliders/CategorySlider";
import Header from "@/components/ui/Header";
import SearchBar from "@/components/ui/SearchBar";
import HomeFilterBar from "@/components/ui/HomeFilterBar";
import FilterBottomSheet from "@/components/ui/FilterBottomSheet";
import SectionHeader from "@/components/SectionHeader";
import MenuCard from "@/components/cards/MenuCard";
import ProductCardSkeleton from "@/components/skeleton/ProductCardSkeleton";
import OfferComponent from "@/features/offer/components/OfferCardComponent";
import HomeScreenBannerAnimations from "@/components/animations/HomeScreenBannerAnimations";

import { useUserStore } from "@/store/user.store";
import { useAddressStore } from "@/store/address.store";
import { setTabBarHidden, showTabBarImmediately } from "@/store/tabBarVisibility";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";
import { useOffers } from "@/features/offersAndCupons/hooks/useOffersQuery.hook";
import { useLocation } from "@/features/location/hooks/Usecustomerlocation";
import { Menu, useMenus } from "@/features/menus";
import { useMenusCategories } from "@/features/menus/hooks/useMenusCategoriesQuery";

// Android LayoutAnimation opt-in
if (
  Platform.OS === "android" &&
  !(global as any).nativeFabricUIManager &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export const DEFAULT_CATEGORY_IMAGES: Record<string, string> = {
  Pizza: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
  Burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
  Rolls:
    "https://images.unsplash.com/photo-1695712641569-05eee7b37b6d?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  Beverages:
    "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8QmV2ZXJhZ2VzfGVufDB8fDB8fHww",
  Desserts:
    "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8RGVzc2VydHN8ZW58MHx8MHx8fDA%3D",
  Combos:
    "https://images.unsplash.com/photo-1773620494293-e9e075dd48fd?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8Y29tYm8lMjBmb29kfGVufDB8MnwwfHx8MA%3D%3D",
  Starters:
    "https://images.unsplash.com/photo-1612204021719-fa46ad9bd805?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8U3RhcnRlcnN8ZW58MHwyfDB8fHww",
  Biryani:
    "https://images.unsplash.com/photo-1708782345014-db93ddd5608f?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8QmlyeWFuaXxlbnwwfDJ8MHx8fDA%3D",
  Chinese:
    "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Q2hpbmVzZSUyMGZvb2R8ZW58MHwyfDB8fHww",
  SouthIndian:
    "https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8U291dGhJbmRpYW5mb29kfGVufDB8MnwwfHx8MA%3D%3D",
  Snacks:
    "https://images.unsplash.com/photo-1782227035967-d285f8e4f993?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fFNuYWNrc3xlbnwwfDJ8MHx8fDA%3D",
  MainCourse:
    "https://images.unsplash.com/photo-1703695423547-77459814bf62?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8TWFpbkNvdXJzZSUyMGZvb2R8ZW58MHwyfDB8fHww",
  Sides:
    "https://images.unsplash.com/photo-1591519095398-74de8421b0c9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8U2lkZXMlMjBmb29kfGVufDB8MnwwfHx8MA%3D%3D",
  Specials:
    "https://images.unsplash.com/photo-1693922874336-fd3c4b0084b4?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8U3BlY2lhbHMlMjBmb29kfGVufDB8MnwwfHx8MA%3D%3D",
};

const DEFAULT_CATEGORY_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

const SCREEN_SAFE_AREA: Edge[] = ["top", "bottom"];

const OFFER_FALLBACK_IMAGES = [
  require("@/assets/images/offers/img-1.webp"),
  require("@/assets/images/offers/img-2.webp"),
  require("@/assets/images/offers/img-3.webp"),
];
const OFFER_ACCENT_COLORS = ["#16A34A", "#9333EA", "#2563EB", "#D97706", "#E11D48"];
const REFRESH_COLORS = [theme.colors.primary[500]];
const OfferSeparator = () => <View style={{ width: 5 }} />;

const GAP = theme.layout.cardGap;
const INITIAL_BATCH_SIZE = 12;
const BATCH_INCREMENT = 16;

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, isSmallMobile, isTablet, isDesktop } = useDeviceType();

  // ── Data ────────────────────────────────────────────────────────────
  const userName = useUserStore((state) => state.user?.name ?? "");
  const userLocation = useUserStore((state) => state.user?.currentLocation);
  const { data: apiMenus, isLoading, refetch: refetchMenus } = useMenus();
  const {
    data: categoriesApi,
    isLoading: isCategoriesLoading,
    refetch: refetchCategories,
  } = useMenusCategories();
  const { data: apiOffers = [], refetch: refetchOffers } = useOffers();
  const { location, syncIfLocationChanged } = useLocation();
  const selectedAddressLine = useAddressStore((s) => s.selectedAddress?.addressLine);

  const menus = useMemo(() => apiMenus ?? [], [apiMenus]);

  // ── Pull-to-refresh ─────────────────────────────────────────────────
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchMenus(), refetchCategories(), refetchOffers()]);
    } catch (error) {
      console.error("Pull-to-refresh data sync execution failure:", error);
    } finally {
      setRefreshing(false);
    }
  }, [refetchMenus, refetchCategories, refetchOffers]);

  // ── Category normalization ──────────────────────────────────────────
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    menus.forEach((menu) => {
      counts[menu.category] = (counts[menu.category] || 0) + 1;
    });
    return counts;
  }, [menus]);

  const normalizedCategories = useMemo<Category[]>(() => {
    const allCategory: Category = {
      id: "all",
      name: "All",
      image: DEFAULT_CATEGORY_FALLBACK_IMAGE,
      count: menus.length,
    };

    if (!categoriesApi || categoriesApi.length === 0) {
      return [allCategory];
    }

    return [
      allCategory,
      ...categoriesApi.map((cat) => {
        const cleanedName = cat.name
          .replace(
            /[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g,
            ""
          )
          .trim();

        return {
          id: cat.name,
          name: cat.name,
          image:
            cat.image ||
            DEFAULT_CATEGORY_IMAGES[cleanedName] ||
            DEFAULT_CATEGORY_FALLBACK_IMAGE,
          count:
            typeof cat.count === "number"
              ? cat.count
              : categoryCounts[cat.name] || 0,
        };
      }),
    ];
  }, [categoriesApi, categoryCounts, menus.length]);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isVegOnly, setIsVegOnly] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const filterSheetRef = useRef<BottomSheetModal>(null);

  const handleCategorySelect = useCallback((id: string) => {
    setSelectedCategory(id);
  }, []);

  const handleToggleVeg = useCallback(() => {
    setIsVegOnly((prev) => !prev);
  }, []);

  const toggleFilter = useCallback((value: string) => {
    setSelectedFilters((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  }, []);

  const handleOpenFilters = useCallback(() => {
    filterSheetRef.current?.present();
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedFilters([]);
  }, []);

  const filteredMenus = useMemo(() => {
    let list = menus;

    // 1. Category Filter
    if (selectedCategory !== "all") {
      list = list.filter((menu) => menu.category === selectedCategory);
    }

    // 2. Veg / Non-Veg Preferences
    if (
      isVegOnly ||
      selectedFilters.includes("veg_only") ||
      selectedFilters.includes("Veg Only") ||
      selectedFilters.includes("Veg")
    ) {
      list = list.filter((menu) => menu.vegOrNonVeg === "Veg");
    } else if (
      selectedFilters.includes("non_veg") ||
      selectedFilters.includes("Non-Veg") ||
      selectedFilters.includes("Non Veg")
    ) {
      list = list.filter(
        (menu) =>
          menu.vegOrNonVeg === "NonVeg" ||
          (menu as any).vegOrNonVeg === "Non-Veg"
      );
    }

    // 3. Customer Rating
    if (
      selectedFilters.includes("rating_45") ||
      selectedFilters.includes("⭐ 4.5+")
    ) {
      list = list.filter((menu) => (menu.rating || 0) >= 4.5);
    } else if (
      selectedFilters.includes("rating_4") ||
      selectedFilters.includes("rating_40") ||
      selectedFilters.includes("⭐ 4.0+") ||
      selectedFilters.includes("⭐ 4+")
    ) {
      list = list.filter((menu) => (menu.rating || 0) >= 4.0);
    } else if (
      selectedFilters.includes("rating_35") ||
      selectedFilters.includes("⭐ 3.5+")
    ) {
      list = list.filter((menu) => (menu.rating || 0) >= 3.5);
    }

    // 4. Price Ranges
    if (
      selectedFilters.includes("price_under_150") ||
      selectedFilters.includes("Under ₹150")
    ) {
      list = list.filter((menu) => menu.price < 150);
    } else if (
      selectedFilters.includes("price_150_300") ||
      selectedFilters.includes("₹150 - ₹300")
    ) {
      list = list.filter((menu) => menu.price >= 150 && menu.price <= 300);
    } else if (
      selectedFilters.includes("price_above_300") ||
      selectedFilters.includes("Above ₹300")
    ) {
      list = list.filter((menu) => menu.price > 300);
    }

    // 5. Sorting
    if (
      selectedFilters.includes("price_low") ||
      selectedFilters.includes("Price: Low to High") ||
      selectedFilters.includes("Lowest Price")
    ) {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (
      selectedFilters.includes("price_high") ||
      selectedFilters.includes("Price: High to Low")
    ) {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (
      selectedFilters.includes("top_rated") ||
      selectedFilters.includes("Top Rated") ||
      selectedFilters.includes("Highest Rated")
    ) {
      list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return list;
  }, [menus, selectedCategory, isVegOnly, selectedFilters]);

  // ── Progressive Pagination State ─────────────────────────────────────
  const [displayCount, setDisplayCount] = useState(INITIAL_BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const onEndReachedCalledDuringMomentum = useRef(true);

  // Reset pagination when filtered list length changes
  useEffect(() => {
    setDisplayCount(INITIAL_BATCH_SIZE);
  }, [filteredMenus.length]);

  const numColumns = useMemo(() => {
    if (width >= 600) return 2;
    return 1;
  }, [width]);

  const isMultiColumn = numColumns > 1;

  const skeletonList = useMemo(() => {
    return Array.from({ length: numColumns * 2 }, (_, i) => i + 1);
  }, [numColumns]);

  const visibleMenus = useMemo(() => {
    if (filteredMenus.length <= INITIAL_BATCH_SIZE) return filteredMenus;
    return filteredMenus.slice(0, displayCount);
  }, [filteredMenus, displayCount]);

  const listData = isLoading ? skeletonList : visibleMenus;
  const hasNextPage = filteredMenus.length > displayCount;
  const isFetchingNextPage = isLoadingMore;

  const fetchNextPage = useCallback(() => {
    setIsLoadingMore(true);
    const timer = setTimeout(() => {
      if (filteredMenus.length > displayCount) {
        setDisplayCount((prev) => Math.min(prev + BATCH_INCREMENT, filteredMenus.length));
      }
      setIsLoadingMore(false);
    }, 200);

    return () => clearTimeout(timer);
  }, [filteredMenus.length, displayCount]);

  const handleEndReached = useCallback(() => {
    if (!onEndReachedCalledDuringMomentum.current && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
      onEndReachedCalledDuringMomentum.current = true;
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const openMenuDetails = useCallback(
    (menu: (typeof menus)[number]) => {
      if (menu.image) {
        void ExpoImage.prefetch(menu.image, "memory-disk");
      }
      router.push(`/menu/${String(menu.id)}` as any);
    },
    [router]
  );

  // ── Prefetch & Location sync ─────────────────────────────────────────
  const prefetchedUrls = useRef<Set<string>>(new Set());

  useEffect(() => {
    const timer = setTimeout(() => {
      const allUrls = menus.map((menu) => menu.image).filter(Boolean) as string[];
      const newUrls = allUrls.filter((url) => !prefetchedUrls.current.has(url));
      if (newUrls.length > 0) {
        newUrls.forEach((url) => prefetchedUrls.current.add(url));
        void ExpoImage.prefetch(newUrls, "memory-disk");
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [menus]);

  useEffect(() => {
    const timer = setTimeout(() => {
      syncIfLocationChanged(userLocation);
    }, 1200);
    return () => clearTimeout(timer);
  }, [syncIfLocationChanged, userLocation]);

  const liveOffers = useMemo(() => {
    if (!apiOffers || apiOffers.length === 0) return [];
    return apiOffers.map((o, index) => {
      const discountLabel = o.discountPercent
        ? `${o.discountPercent}% OFF`
        : o.maxDiscount
        ? `₹${o.maxDiscount} OFF`
        : "SPECIAL OFFER";
      const subtitle =
        o.description ||
        (o.minOrderAmount ? `on orders above ₹${o.minOrderAmount}` : "Valid for today");
      const validTill = o.validTill
        ? `Valid till ${new Date(o.validTill).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          })}`
        : "Limited time";

      return {
        id: o.id || o.code || `offer-${index}`,
        title: o.title || discountLabel,
        subtitle,
        couponCode: o.code,
        validTill,
        accentColor: OFFER_ACCENT_COLORS[index % OFFER_ACCENT_COLORS.length],
        image: OFFER_FALLBACK_IMAGES[index % OFFER_FALLBACK_IMAGES.length],
      };
    });
  }, [apiOffers]);

  const offersListRef = useRef<any>(null);
  const offersIndexRef = useRef(0);

  useEffect(() => {
    if (liveOffers.length <= 1) return;
    const interval = setInterval(() => {
      if (!offersListRef.current) return;
      offersIndexRef.current = (offersIndexRef.current + 1) % liveOffers.length;
      try {
        offersListRef.current.scrollToIndex({
          index: offersIndexRef.current,
          animated: true,
        });
      } catch {
        // Safe catch
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [liveOffers.length]);

  const renderOfferItem = useCallback(
    ({ item }: { item: (typeof liveOffers)[number] }) => (
      <OfferComponent
        title={item.title}
        subtitle={item.subtitle}
        couponCode={item.couponCode}
        validTill={item.validTill}
        accentColor={item.accentColor}
        image={item.image}
      />
    ),
    []
  );

  const offerKeyExtractor = useCallback((item: (typeof liveOffers)[number]) => item.id, []);

  const handleLocationPress = useCallback(() => {
    router.push("/addresses");
  }, [router]);

  const handleSearchPress = useCallback(() => {
    router.push("/search");
  }, [router]);

  const headerLocation = useMemo(() => {
    return selectedAddressLine || (location?.components.area ?? "Select Location");
  }, [selectedAddressLine, location?.components.area]);

  // ── Render Item & Key Extractor for Main List ────────────────────────
  const renderItem: ListRenderItem<Menu | any> = useCallback(
    ({ item }) => {
      if (isLoading) {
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
        <View
          style={[
            styles.itemWrapper,
            isMultiColumn && {
              marginHorizontal: GAP / 2,
            },
          ]}
        >
          <MenuCard menu={item as Menu} onPress={() => openMenuDetails(item)} />
        </View>
      );
    },
    [isLoading, isMultiColumn, openMenuDetails]
  );

  const keyExtractor = useCallback(
    (item: any, index: number) =>
      isLoading ? `skeleton-${index}` : (item as Menu).id?.toString() ?? `menu-${index}`,
    [isLoading]
  );

  const getItemType = useCallback(
    () => (isLoading ? "skeleton" : "menu_card"),
    [isLoading]
  );

  const ItemSeparator = useCallback(
    () => <View style={styles.separator} />,
    []
  );

  // ── List Footer Component ────────────────────────────────────────────
  const ListFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <View style={styles.footerLoader}>
          <ActivityIndicator size="small" color={theme.colors.primary[500]} />
          <Text style={styles.footerLoaderText}>Loading more delicious options...</Text>
        </View>
      );
    }

    if (!hasNextPage && filteredMenus.length > INITIAL_BATCH_SIZE && !isLoading) {
      return (
        <View style={styles.endOfListContainer}>
          <View style={styles.endLine} />
          <Text style={styles.endOfListText}>You&apos;ve seen all menus ✨</Text>
          <View style={styles.endLine} />
        </View>
      );
    }

    return <View style={{ height: 24 }} />;
  }, [isFetchingNextPage, hasNextPage, filteredMenus.length, isLoading]);

  // ── Tab Bar & Infinite Scroll Tracking ──────────────────────────────
  const lastOffset = useRef(0);
  const isHidden = useRef(false);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
      const currentOffset = contentOffset.y;
      const diff = currentOffset - lastOffset.current;

      // 1. Tab Bar Visibility
      if (currentOffset <= 0) {
        showTabBarImmediately();
        isHidden.current = false;
      } else if (Math.abs(diff) >= 10) {
        if (diff > 0 && !isHidden.current) {
          setTabBarHidden(true);
          isHidden.current = true;
        } else if (diff < 0 && isHidden.current) {
          setTabBarHidden(false);
          isHidden.current = false;
        }
      }
      lastOffset.current = currentOffset;

      // 2. Infinite Scroll Auto-Load (within 450px of bottom)
      const paddingToBottom = 450;
      const isCloseToBottom =
        layoutMeasurement.height + currentOffset >= contentSize.height - paddingToBottom;

      if (isCloseToBottom && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage]
  );

  return (
    <Screen
      scroll
      stickyHeaderIndices={[1]}
      safeArea={SCREEN_SAFE_AREA}
      horizontalPadding={false}
      scrollProps={{
        onScroll: handleScroll,
        scrollEventThrottle: 16,
      }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={REFRESH_COLORS}
          tintColor={REFRESH_COLORS[0]}
        />
      }
      overlay={
        <FilterBottomSheet
          ref={filterSheetRef}
          selectedFilters={selectedFilters}
          onToggleFilter={toggleFilter}
          onResetFilters={handleResetFilters}
        />
      }
    >
      {/* 0. Top Hero Section */}
      <HomeScreenBannerAnimations
        style={[
          styles.topColoredSection,
          { marginTop: -insets.top, paddingTop: insets.top },
        ]}
      >
        <Header
          userName={userName}
          location={headerLocation}
          onLocationPress={handleLocationPress}
        />
        <SearchBar onPress={handleSearchPress} />
      </HomeScreenBannerAnimations>

      {/* 1. Sticky Category Slider & Filter Bar (stickyHeaderIndices={[1]}) */}
      <View style={styles.categorySticky}>
        <CategorySlider
          data={normalizedCategories}
          selectedId={selectedCategory}
          onSelect={handleCategorySelect}
          loading={isCategoriesLoading}
        />
        <HomeFilterBar
          isVegOnly={isVegOnly}
          onToggleVeg={handleToggleVeg}
          onOpenFilterModal={handleOpenFilters}
          activeFilterCount={selectedFilters.length}
          selectedFilters={selectedFilters}
          onToggleFilter={toggleFilter}
        />
      </View>

      {/* 2. Best Offers Section */}
      {liveOffers.length > 0 && (
        <View style={styles.offersSection}>
          <SectionHeader title="Best offers for you" icon="gift" />
          <FlashList
            ref={offersListRef}
            data={liveOffers}
            keyExtractor={offerKeyExtractor}
            horizontal
            showsHorizontalScrollIndicator={false}
            renderItem={renderOfferItem}
            ItemSeparatorComponent={OfferSeparator}
            contentContainerStyle={styles.offersListContent}
          />
        </View>
      )}

      {/* 3. Menus Section */}
      <View style={styles.menusSectionContainer}>
        {/* Menu Section Title */}
        <View
          style={[
            styles.menuHeader,
            isSmallMobile && styles.menuHeaderSmall,
            (isTablet || isDesktop) && styles.menuHeaderTablet,
          ]}
        >
          <Text style={styles.menuTitle}>
            {selectedCategory === "all" ? "ALL RESTAURANTS" : selectedCategory.toUpperCase()}
          </Text>
          <Text style={styles.menuCount}>
            {filteredMenus.length} {filteredMenus.length === 1 ? "Item" : "Items"}
          </Text>
        </View>

        {/* Optimized FlashList with responsive column grid and infinite loading */}
        <FlashList
          key={`home-flashlist-cols-${numColumns}`}
          data={listData}
          numColumns={numColumns}
          scrollEnabled={false}
          getItemType={getItemType}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ItemSeparatorComponent={ItemSeparator}
          ListFooterComponent={ListFooter}
          showsVerticalScrollIndicator={false}
          drawDistance={400}
          contentContainerStyle={[
            styles.content,
            isMultiColumn && styles.multiColumnContent,
          ]}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topColoredSection: {},
  categorySticky: {
    backgroundColor: theme.colors.background.primary,
    zIndex: 100,
  },
  offersSection: {
    marginTop: 4,
  },
  offersListContent: {
    paddingBottom: 4,
  },
  menusSectionContainer: {
    marginTop: 4,
    flex: 1,
  },
  menuHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: theme.layout.sectionGap,
    marginBottom: theme.spacing[3],
    marginHorizontal: 12,
  },
  menuHeaderSmall: {
    marginHorizontal: 8,
    marginBottom: theme.spacing[2],
  },
  menuHeaderTablet: {
    marginHorizontal: 16,
  },
  menuTitle: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.md,
    color: theme.colors.text.primary,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  menuCount: {
    fontFamily: theme.typography.family.medium,
    fontSize: 13,
    color: theme.colors.text.secondary,
  },
  content: {
    paddingBottom: theme.spacing[4],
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
  footerLoader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    marginHorizontal: 16,
    marginBottom: theme.spacing[2],
  },
  footerLoaderText: {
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
    marginBottom: theme.spacing[4],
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