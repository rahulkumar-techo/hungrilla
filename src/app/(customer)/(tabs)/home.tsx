import { Image as ExpoImage, Image } from "expo-image";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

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
import {
  useMenus
} from "@/features/menus";
import { useMenusCategories } from "@/features/menus/hooks/useMenusCategoriesQuery";
import OfferComponent from "@/features/offer/components/OfferCardComponent";
import { FlashList } from "@shopify/flash-list";
import { FILTERS } from "../../../../dummy/filters";


const DEFAULT_CATEGORY_EMOJI: Record<string, string> = {
  Pizza: "🍕",
  Burger: "🍔",
  Rolls: "🌯",
  Beverages: "🥤",
  Desserts: "🍰",
  Combos: "🍱",
  Starters: "🍟",
  Biryani: "🍛",
  Chinese: "🥡",
  "South Indian": "🥞",
  Snacks: "🍿",
  "Main Course": "🍽️",
  Sides: "🍗",
  Specials: "⭐",
};

export default function Home() {
  const router = useRouter();
  // const [dumMenus, setDumMenus] = useState<MenusResponse | null>(null);

  const user = useUserStore((state) => state.user);
  const { data: apiMenus, isLoading } = useMenus();
  const { data: categoriesApi, isLoading: isCategoriesLoading } = useMenusCategories()

  // console.log(JSON.stringify(apiMenus, null, 2), "apiMenus");

  const menus = useMemo(
    () => apiMenus ?? [],
    [apiMenus]
  );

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
      name: "🍽️ All",
      image: "",
      emoji: "🍽️",
      count: menus.length,
    };

    if (!categoriesApi || categoriesApi.length === 0) {
      return [allCategory];
    }

    const mapped = categoriesApi.map((cat) => ({
      id: cat.name,
      name: cat.name,
      image: cat.image || "",
      emoji: cat.emoji || DEFAULT_CATEGORY_EMOJI[cat.name] || "🍽️",
      count: typeof cat.count === "number" ? cat.count : categoryCounts[cat.name] || 0,
    }));

    return [allCategory, ...mapped];
  }, [categoriesApi, categoryCounts, menus.length]);

  const [selectedCategory, setSelectedCategory] = useState("all");

  const [showFilters, setShowFilters] = useState(false);

  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);

  const filteredMenus = useMemo(() => {
    if (selectedCategory === "all") return menus;

    return menus.filter(
      (menu) => menu.category === selectedCategory
    );
  }, [menus, selectedCategory]);

  useEffect(() => {
    const imageUrls = menus
      .map((menu) => menu.image)
      .filter(Boolean);

    if (imageUrls.length > 0) {
      void ExpoImage.prefetch(imageUrls, "memory-disk");
    }
  }, [menus]);

  const openMenuDetails = useCallback(
    async (menu: (typeof menus)[number]) => {
      if (menu.image) {
        await ExpoImage.prefetch(menu.image, "memory-disk");
      }

      router.push(`/menu/${String(menu.id)}` as any);
    },
    [router]
  );

  const toggleFilter = (value: string) => {
    setSelectedFilters((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  };

  const handleOffers = () => {
    router.push("/offers");
  }

    const { location, syncIfLocationChanged } = useLocation();

    useEffect(() => {
        // 300m default threshold — bump to 1000 if you want city-level sensitivity,
        // or lower to ~100 if you want it tighter (neighborhood-level)
        syncIfLocationChanged(user?.currentLocation);
    }, [syncIfLocationChanged, user?.currentLocation]);

  const listRef = useRef<any>(null);
  const currentIndex = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      currentIndex.current =
        (currentIndex.current + 1) % offers.length;

      listRef.current?.scrollToIndex({
        index: currentIndex.current,
        animated: true,
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // While the menus are loading for the first time, show the full-screen Home
  // skeleton instead of a partial UI. This keeps the whole screen in a single,
  // cohesive loading state until the data is ready.
  // if (isLoading) {
  //   return (
  //     <Screen>
  //       <HomeSkeleton />
  //     </Screen>
  //   );
  // }

  return (
    // NOTE: sticky headers only work on DIRECT children of the ScrollView.
    // Header (0), SearchBar (1), category slider (2 = sticky), MenuSection (3)
    // must therefore be direct siblings here — no wrapping <Container>, which
    // would collapse everything into a single child and break stickiness.
    <Screen scroll stickyHeaderIndices={[3]} safeArea={["bottom", "top"]}>

      {/* DISPLAY ALWAYS CURRENT LOCATION  */}
      <Header
        userName={user?.name ?? ""}
        location={location?.components.area ?? ""}
      />

      <SearchBar
        onPress={() => router.push("/search")}
        onFilterPress={() => setShowFilters(true)}
        filterModal={
          <FilterModal
            visible={showFilters}
            onClose={() => setShowFilters(false)}
          >
            {FILTERS.map((section) => (
              <View
                key={section.title}
                style={styles.section}
              >
                <Text style={styles.sectionTitle}>
                  {section.title}
                </Text>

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
              <Button
                title="Reset"
                variant="outline"
                onPress={() => setSelectedFilters([])}
              />

              <Button
                title="Apply"
                onPress={() => {
                  setShowFilters(false);
                }}
              />
            </View>
          </FilterModal>
        }
      />

      {/* Display offers Discount Bannner Image  */}
      <Pressable onPress={handleOffers}>
        <Image
          source={require("@/assets/images/offersBaner.png")}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
          style={styles.banner}
        />
      </Pressable>


      {/* Sticky category slider (index 2). The background is opaque so the
          list scrolling underneath stays hidden while it's pinned. */}
      <View style={styles.categorySticky}>
        <CategorySlider
          data={normalizedCategories}
          selectedId={selectedCategory}
          onSelect={setSelectedCategory}
          loading={isCategoriesLoading}
        />
      </View>

      <View>
        <SectionHeader
          title="Best offers for you"
          icon="gift"
        />
        <FlashList
          ref={listRef}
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
        title={selectedCategory === "all" ? "🍽️ All" : selectedCategory}
        menus={filteredMenus}
        onMenuPress={openMenuDetails}
        loading={isLoading}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  categorySticky: {
    backgroundColor: theme.colors.background.primary,
    // Bleed edge-to-edge past the Screen's horizontal padding so the opaque
    // background fully covers the list scrolling underneath while pinned.
    marginHorizontal: -theme.layout.screenPadding,
    // paddingHorizontal: theme.layout.screenPadding,
  },
  banner: {
    width: "100%",
    height: 180,
    borderRadius: 16,
    marginBottom: theme.spacing[4]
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
