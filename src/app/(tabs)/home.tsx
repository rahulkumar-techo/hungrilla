import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Image as ExpoImage } from "expo-image";

import Screen from "@/components/layout/Screen";
import CategorySlider from "@/components/sliders/CategorySlider";
import { Button } from "@/components/buttons/Button";
import SearchBar from "@/components/ui/SearchBar";
import Header from "@/components/ui/Header";
import FilterModal from "@/components/ui/FilterModal";
import Chip from "@/components/ui/Chip";
import HomeSkeleton from "@/components/skeleton/HomeSkeleton";

import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";

import { FILTERS } from "../../../dummy/filters";
import {
  //  MenusResponse,
   useMenus
} from "@/features/menus";
import MenuSection from "@/components/sections/MenusSection";
import { dummyMenusResponse } from "@/dum-source";

const categories = [
  { id: "all", name: "🍽️ All" },
  { id: "Pizza", name: "🍕 Pizza" },
  { id: "Burger", name: "🍔 Burger" },
  { id: "Rolls", name: "🌯 Rolls" },
  { id: "Beverages", name: "🥤 Beverages" },
  { id: "Desserts", name: "🍰 Desserts" },
  { id: "Combos", name: "🍱 Combos" },
  { id: "Starters", name: "🍟 Starters" },
];

export default function Home() {
  console.log("🏠 Home Render");
  useEffect(() => {
  console.log("🏠 Home Mounted");
}, []);

  const router = useRouter();
  // const [dumMenus, setDumMenus] = useState<MenusResponse | null>(null);
 
  const user = useUserStore((state) => state.user);

  const { data: apiMenus, isLoading } = useMenus();
  const menus = useMemo(
    () =>
      apiMenus && apiMenus.length > 0
        ? apiMenus
        : dummyMenusResponse.items,
    [apiMenus]
  );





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


  useEffect(() => {
  console.timeEnd("Home Render");
}, []);

  // While the menus are loading for the first time, show the full-screen Home
  // skeleton instead of a partial UI. This keeps the whole screen in a single,
  // cohesive loading state until the data is ready.
  if (isLoading && !dummyMenusResponse.items.length) {
    return (
      <Screen>
        <HomeSkeleton />
      </Screen>
    );
  }

  return (
    // NOTE: sticky headers only work on DIRECT children of the ScrollView.
    // Header (0), SearchBar (1), category slider (2 = sticky), MenuSection (3)
    // must therefore be direct siblings here — no wrapping <Container>, which
    // would collapse everything into a single child and break stickiness.
    <Screen scroll stickyHeaderIndices={[2]}>
      <Header
        userName={user?.name ?? ""}
        location="Darbhanga, Bihar"
        notificationCount={20}
        onNotificationPress={() =>
          router.push("/notifications")
        }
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

      {/* Sticky category slider (index 2). The background is opaque so the
          list scrolling underneath stays hidden while it's pinned. */}
      <View style={styles.categorySticky}>
        <CategorySlider
          data={categories}
          selectedId={selectedCategory}
          onSelect={setSelectedCategory}
        />
      </View>

      <MenuSection
        title={
          categories.find(
            (c) => c.id === selectedCategory
          )?.name ?? "🍽️ All"
        }
        menus={filteredMenus}
        onMenuPress={openMenuDetails}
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
    paddingHorizontal: theme.layout.screenPadding,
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
