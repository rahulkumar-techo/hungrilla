import { Image as ExpoImage } from "expo-image";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutAnimation,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  UIManager,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

import { Button } from "@/components/buttons/Button";
import Screen from "@/components/layout/Screen";
import CategorySlider, { Category } from "@/components/sliders/CategorySlider";
import Chip from "@/components/ui/Chip";
import FilterModal from "@/components/ui/FilterModal";
import Header from "@/components/ui/Header";
import SearchBar from "@/components/ui/SearchBar";

import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";

import SectionHeader from "@/components/SectionHeader";
import MenuSection from "@/components/sections/MenusSection";
import { offers } from "@/constant/offer-data";
import { useLocation } from "@/features/location/hooks/Usecustomerlocation";
import { useMenus } from "@/features/menus";
import { useMenusCategories } from "@/features/menus/hooks/useMenusCategoriesQuery";
import OfferBannerSlider from "@/features/offer/components/OfferBannerSlider";
import OfferComponent from "@/features/offer/components/OfferCardComponent";
import { FlashList } from "@shopify/flash-list";
import { FILTERS } from "../../../../dummy/filters";
import { useAddressStore } from "@/store/address.store";
import HomeScreenBannerAnimations from "@/components/animations/HomeScreenBannerAnimations";

// Android needs this opt-in for LayoutAnimation in Old Architecture (Paper); iOS has it enabled by default, and in New Architecture (Fabric) it is a no-op.
if (
  Platform.OS === "android" &&
  !(global as any).nativeFabricUIManager &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ─────────────────────────────────────────────────────────────────────────
// Fallback category images — used only when the backend doesn't send its
// own `cat.image`. Keyed by the *cleaned* category name (emoji/prefix
// stripped) so lookups match what normalizedCategories produces below.
// ─────────────────────────────────────────────────────────────────────────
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

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // ── Data ────────────────────────────────────────────────────────────
  const user = useUserStore((state) => state.user);
  const { data: apiMenus, isLoading, refetch: refetchMenus } = useMenus();
  const {
    data: categoriesApi,
    isLoading: isCategoriesLoading,
    refetch: refetchCategories,
  } = useMenusCategories();
  const { location, syncIfLocationChanged } = useLocation();
  // Get address which is selected by the user/customer
  const myAddress = useAddressStore((s) => s.selectedAddress);

  const menus = useMemo(() => apiMenus ?? [], [apiMenus]);

  // ── Pull-to-refresh ─────────────────────────────────────────────────
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchMenus(), refetchCategories()]);
    } catch (error) {
      console.error("Pull-to-refresh data sync execution failure:", error);
    } finally {
      setRefreshing(false);
    }
  }, [refetchMenus, refetchCategories]);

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
        // Strip emoji/variant-selector prefixes some backends embed in the
        // name (e.g. "🍕 Pizza" -> "Pizza") so lookups against
        // DEFAULT_CATEGORY_IMAGES actually match.
        const cleanedName = cat.name
          .replace(
            /[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g,
            ""
          )
          .trim();

        return {
          id: cat.name,
          name: cat.name,
          // Prefer the backend-provided image, then the local dictionary,
          // then a generic placeholder — `image` should never be empty.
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
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);

  const filteredMenus = useMemo(() => {
    if (selectedCategory === "all") return menus;
    return menus.filter((menu) => menu.category === selectedCategory);
  }, [menus, selectedCategory]);

  const toggleFilter = useCallback((value: string) => {
    setSelectedFilters((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  }, []);

  const handleOffers = useCallback(() => {
    router.push("/offers");
  }, [router]);

  const openMenuDetails = useCallback(
    async (menu: (typeof menus)[number]) => {
      if (menu.image) {
        await ExpoImage.prefetch(menu.image, "memory-disk");
      }
      router.push(`/menu/${String(menu.id)}` as any);
    },
    [router]
  );

  // ── Side effects ────────────────────────────────────────────────────

  // Prefetch menu item images so cards don't pop in blank while scrolling.
  useEffect(() => {
    const imageUrls = menus.map((menu) => menu.image).filter(Boolean);
    if (imageUrls.length > 0) {
      void ExpoImage.prefetch(imageUrls, "memory-disk");
    }
  }, [menus]);

  // Re-sync backend location if the device has moved meaningfully.
  // 300m default threshold — bump to 1000 for city-level sensitivity,
  // or lower to ~100 for neighborhood-level precision.
  useEffect(() => {
    syncIfLocationChanged(user?.currentLocation);
  }, [syncIfLocationChanged, user?.currentLocation]);

  // Autoplay the "Best offers for you" horizontal list.
  const offersListRef = useRef<any>(null);
  const offersIndexRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      offersIndexRef.current = (offersIndexRef.current + 1) % offers.length;
      offersListRef.current?.scrollToIndex({
        index: offersIndexRef.current,
        animated: true,
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // ── Sticky category-rail padding ────────────────────────────────────
  // The colored top section (Header/SearchBar/Banner) sits above the
  // category rail in normal flow. Once the user scrolls far enough that
  // the rail becomes pinned under the status bar (stickyHeaderIndices),
  // it needs extra top padding to clear the status bar/notch — but only
  // *while* it's actually stuck, not while it's still in its normal spot.
  //
  // Uses LayoutAnimation instead of an Animated.Value because paddingTop
  // is a layout property, which Animated can't drive on the native
  // thread ("Style property 'paddingTop' is not supported by native
  // animated module"). LayoutAnimation is RN's purpose-built API for
  // animating layout changes and also smoothly reflows CategorySlider's
  // children into the new padding, not just the padding itself.
  const [topSectionHeight, setTopSectionHeight] = useState(0);
  const [isCategoryRailStuck, setIsCategoryRailStuck] = useState(false);

  const handleStickyPadding = useCallback(
    (scrollY: number) => {
      const shouldStick = topSectionHeight > 0 && scrollY >= topSectionHeight;
      if (shouldStick === isCategoryRailStuck) return;

      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setIsCategoryRailStuck(shouldStick);
    },
    [topSectionHeight, isCategoryRailStuck]
  );

  const onScreenScroll = useCallback(
    (event: any) => {
      handleStickyPadding(event.nativeEvent.contentOffset.y);
    },
    [handleStickyPadding]
  );

  const onTopSectionLayout = useCallback((event: any) => {
    setTopSectionHeight(event.nativeEvent.layout.height);
  }, []);

  return (
    // NOTE: sticky headers only work on DIRECT children of the ScrollView.
    // Children: topColoredSection (0), categorySticky (1 = sticky),
    // "Best offers" section (2), MenuSection (3).
    <Screen
      scroll
      stickyHeaderIndices={[1]}
      safeArea={["bottom"]}
      scrollProps={{ onScroll: onScreenScroll }}
      horizontalPadding={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[theme.colors.primary[500]]}
          tintColor={theme.colors.primary[500]}
        />
      }
    >
      {/* Top Hero Section: Header, SearchBar, Filters and Animated Promo Banner */}
      <HomeScreenBannerAnimations
        style={[styles.topColoredSection, { paddingTop: insets.top }]}
        onLayout={onTopSectionLayout}
      >
        <Header
          userName={user?.name ?? ""}
          location={myAddress && myAddress.addressLine ? myAddress.addressLine : (location?.components.area ?? "Select Location")}
          onLocationPress={() => router.push("/addresses")}
        />

        <SearchBar
          onPress={() => router.push("/search")}
          onFilterPress={() => setShowFilters(true)}
          filterModal={
            <FilterModal visible={showFilters} onClose={() => setShowFilters(false)}>
              {FILTERS.map((section) => (
                <View key={section.title} style={styles.section}>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  <View style={styles.chips}>
                    {section.items.map((item) => (
                      <Chip
                        key={item}
                        label={item}
                        selected={selectedFilters.includes(item)}
                        onPress={() => toggleFilter(item)}
                      />
                    ))}
                  </View>
                </View>
              ))}

              <View style={styles.footer}>
                <Button title="Reset" variant="outline" onPress={() => setSelectedFilters([])} />
                <Button title="Apply" onPress={() => setShowFilters(false)} />
              </View>
            </FilterModal>
          }
        />
      </HomeScreenBannerAnimations>

      {/* Sticky category slider (index 1). Has its own opaque background
          so the list scrolling underneath stays hidden while pinned, and
          animates in top padding only once it's actually stuck. */}
      <View
        style={[
          styles.categorySticky,
          { paddingTop: isCategoryRailStuck ? insets.top : 0 },
        ]}
      >
        <CategorySlider
          data={normalizedCategories}
          selectedId={selectedCategory}
          onSelect={setSelectedCategory}
          loading={isCategoriesLoading}
        />
      </View>

      <View>
        <SectionHeader title="Best offers for you" icon="gift" />
        <FlashList
          ref={offersListRef}
          data={offers}
          
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <OfferComponent
              title={item.title}
              subtitle={item.subtitle}
              couponCode={item.couponCode}
              validTill={item.validTill}
              accentColor={item.accentColor}
              image={item.image}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ width: 5 }} />}
          contentContainerStyle={{ marginBottom: 16 }}
        />
      </View>

      <MenuSection
        title={selectedCategory === "all" ? "ALL RESTAURANTS" : selectedCategory}
        menus={filteredMenus}
        onMenuPress={openMenuDetails}
        loading={isLoading}
        onSeeAll={()=>{}}
        // sectionHeader
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Bleeds edge-to-edge past Screen's horizontal padding, then restores
  // inner padding so Header/SearchBar/Banner still line up with content
  // below. Top padding comes from insets so it clears the status bar/notch.
  topColoredSection: {
    // marginHorizontal: -theme.layout.screenPadding,
    // paddingHorizontal: theme.layout.screenPadding,
    // borderBottomLeftRadius: 24,
    // borderBottomRightRadius: 24,
  },
  categorySticky: {
    backgroundColor: theme.colors.background.primary,
    marginHorizontal: -theme.layout.screenPadding,
  },
  section: {
    marginBottom: theme.spacing[5],
  },
  sectionTitle: {
    marginBottom: theme.spacing[3],
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing[2],
  },
  footer: {
    flexDirection: "row",
    gap: theme.spacing[3],
    marginTop: theme.spacing[4],
  },
});