import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Screen from "@/components/layout/Screen";
import SearchedListCard from "@/components/cards/SearchedListCard";
import SearchBar from "@/components/ui/SearchBar";
import {
  useRestaurants,
  useSearchAll,
  useSearchMenus,
  type Restaurant,
} from "@/features/search";
import type { Menu } from "@/features/menus/types";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";

type FilterTab = "all" | "dishes" | "restaurants" | "veg";

const POPULAR_SEARCH_CHIPS = [
  { label: "Pizza 🍕", query: "Pizza" },
  { label: "Burger 🍔", query: "Burger" },
  { label: "Biryani 🍚", query: "Biryani" },
  { label: "Rolls 🌯", query: "Rolls" },
  { label: "Beverages 🥤", query: "Beverages" },
  { label: "Desserts 🍰", query: "Desserts" },
  { label: "Combos 🎁", query: "Combos" },
];

interface SearchSectionItem {
  id: string;
  type: "dish" | "restaurant";
  rawDish?: Menu;
  rawRestaurant?: Restaurant;
}

interface SearchSection {
  title: string;
  type: "dishes" | "restaurants";
  data: SearchSectionItem[];
}

export default function SearchScreen() {
  const router = useRouter();
  const { isTablet, isDesktop } = useDeviceType();
  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<FilterTab>("all");

  // Multi-entity search hook
  const { data: searchResults, isLoading: isSearching } = useSearchAll(search);

  // Trending default lists when query is empty
  const { data: defaultRestaurants, isLoading: isLoadingRest } = useRestaurants();
  const { data: defaultMenus, isLoading: isLoadingMenus } = useSearchMenus();

  // Navigation handlers
  const handleDishPress = (dish: Menu) => {
    router.push(`/menu/${String(dish.id)}` as any);
  };

  const handleRestaurantPress = (restaurant: Restaurant) => {
    // If we have a dish from this restaurant, use that or the restaurant id
    const matchedDish = defaultMenus?.find(
      (m) =>
        m.restaurantId === restaurant.id ||
        m.restaurantId === restaurant.restaurantId
    );

    const targetId = matchedDish ? String(matchedDish.id) : restaurant.id;
    router.push(`/menu/${targetId}` as any);
  };

  // Filter and build grouped sections
  const sections: SearchSection[] = useMemo(() => {
    if (!search.trim() || !searchResults) return [];

    let dishes = searchResults.dishes || [];
    let restaurants = searchResults.restaurants || [];

    // Apply Veg Filter
    if (selectedFilter === "veg") {
      dishes = dishes.filter(
        (d) => d.vegOrNonVeg === "Veg" || (d as any).vegOrNonVeg === "Veg"
      );
      restaurants = []; // Hide restaurants when purely filtering for veg dishes
    }

    const res: SearchSection[] = [];

    // Dishes Section
    if (
      (selectedFilter === "all" || selectedFilter === "dishes" || selectedFilter === "veg") &&
      dishes.length > 0
    ) {
      res.push({
        title: `Dishes & Menus (${dishes.length})`,
        type: "dishes",
        data: dishes.map((d) => ({
          id: `dish-${d.id}`,
          type: "dish",
          rawDish: d,
        })),
      });
    }

    // Restaurants Section
    if (
      (selectedFilter === "all" || selectedFilter === "restaurants") &&
      restaurants.length > 0
    ) {
      res.push({
        title: `Restaurants (${restaurants.length})`,
        type: "restaurants",
        data: restaurants.map((r, index) => ({
          id: `rest-${r.id || r.restaurantId || index}`,
          type: "restaurant",
          rawRestaurant: r,
        })),
      });
    }

    return res;
  }, [search, searchResults, selectedFilter]);

  const hasResults = sections.some((s) => s.data.length > 0);

  const renderSectionItem = ({ item }: { item: SearchSectionItem }) => {
    if (item.type === "dish" && item.rawDish) {
      const dish = item.rawDish;
      return (
        <SearchedListCard
          id={dish.id}
          type="dish"
          title={dish.name}
          subtitle={dish.category}
          image={dish.image}
          rating={dish.rating}
          price={dish.price}
          vegOrNonVeg={dish.vegOrNonVeg}
          highlightText={search}
          onPress={() => handleDishPress(dish)}
        />
      );
    }

    if (item.type === "restaurant" && item.rawRestaurant) {
      const rest = item.rawRestaurant;
      return (
        <SearchedListCard
          id={rest.id || rest.restaurantId || "rest"}
          type="restaurant"
          title={rest.name}
          subtitle={rest.cuisine}
          image={rest.bannerImage || rest.coverImage || rest.logo}
          rating={rest.rating || rest.avgRating}
          deliveryTimeMinutes={rest.deliveryTimeMinutes || rest.avgDeliveryTime}
          costForTwo={rest.costForTwo}
          address={rest.address || rest.city}
          isOpen={rest.isOpen !== false}
          highlightText={search}
          onPress={() => handleRestaurantPress(rest)}
        />
      );
    }

    return null;
  };

  const renderSectionHeader = ({ section }: { section: SearchSection }) => (
    <View style={styles.sectionHeaderWrap}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <View style={styles.sectionLine} />
    </View>
  );

  return (
    <Screen>
      {/* Header */}
      <View style={styles.headerRow}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={styles.backBtn}
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={theme.colors.text.primary}
          />
        </Pressable>

        <Text style={styles.headerTitle}>Search Dishes & Restaurants</Text>
      </View>

      {/* Search Bar */}
      <SearchBar
        value={search}
        onChangeText={setSearch}
        onFilterPress={() => {}}
        onVoicePress={() => {}}
      />

      {/* Filter Tabs Row (Active when search text is entered) */}
      {search.trim().length > 0 && (
        <View style={styles.filterTabsRow}>
          {(
            [
              { id: "all", label: "All Results" },
              { id: "dishes", label: "Dishes 🍕" },
              { id: "restaurants", label: "Restaurants 🏪" },
              { id: "veg", label: "Veg Only 🟢" },
            ] as { id: FilterTab; label: string }[]
          ).map((tab) => {
            const isSelected = selectedFilter === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setSelectedFilter(tab.id)}
                style={[
                  styles.filterTabChip,
                  isSelected && styles.filterTabChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterTabChipText,
                    isSelected && styles.filterTabChipTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Main Content Area */}
      {isSearching ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Searching dishes & restaurants...</Text>
        </View>
      ) : search.trim().length > 0 ? (
        /* Results SectionList */
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderSectionItem}
          renderSectionHeader={renderSectionHeader}
          contentContainerStyle={[
            styles.listContent,
            (isTablet || isDesktop) && styles.listContentTablet,
          ]}
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="search-outline"
                size={48}
                color={theme.colors.text.tertiary}
              />
              <Text style={styles.emptyTitle}>No Results Found</Text>
              <Text style={styles.emptySubtitle}>
                We couldn&apos;t find any dishes or restaurants matching &quot;{search}&quot;.
              </Text>
              <Text style={styles.emptyHint}>
                Try searching for Pizza, Burger, Biryani, or Rolls!
              </Text>
            </View>
          }
        />
      ) : (
        /* Default State: Popular Suggestions & Recommended Restaurants */
        <FlatList
          data={defaultRestaurants || []}
          keyExtractor={(item, index) => item.id || `default-rest-${index}`}
          contentContainerStyle={[
            styles.listContent,
            (isTablet || isDesktop) && styles.listContentTablet,
          ]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.suggestionsContainer}>
              {/* Quick Search Chips */}
              <Text style={styles.suggestionsHeading}>Popular Searches</Text>
              <View style={styles.chipsWrap}>
                {POPULAR_SEARCH_CHIPS.map((chip) => (
                  <Pressable
                    key={chip.query}
                    onPress={() => setSearch(chip.query)}
                    style={styles.popularChip}
                  >
                    <Text style={styles.popularChipText}>{chip.label}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.divider} />

              <Text style={styles.suggestionsHeading}>Explore Restaurants</Text>
            </View>
          }
          renderItem={({ item }) => (
            <SearchedListCard
              id={item.id || item.restaurantId || "rest"}
              type="restaurant"
              title={item.name}
              subtitle={item.cuisine}
              image={item.bannerImage || item.coverImage || item.logo}
              rating={item.rating || item.avgRating}
              deliveryTimeMinutes={item.deliveryTimeMinutes || item.avgDeliveryTime}
              costForTwo={item.costForTwo}
              address={item.address || item.city}
              isOpen={item.isOpen !== false}
              onPress={() => handleRestaurantPress(item)}
            />
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    marginBottom: theme.spacing[2],
  },
  backBtn: {
    padding: 4,
    borderRadius: theme.radius.full,
  },
  headerTitle: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },
  filterTabsRow: {
    flexDirection: "row",
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[2],
    gap: theme.spacing[2],
  },
  filterTabChip: {
    paddingHorizontal: theme.spacing[3],
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.secondary,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  filterTabChipActive: {
    backgroundColor: theme.colors.primary[50],
    borderColor: theme.colors.primary[500],
  },
  filterTabChipText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.secondary,
  },
  filterTabChipTextActive: {
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.primary[600],
  },
  listContent: {
    paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[8],
  },
  listContentTablet: {
    maxWidth: 720,
    width: "100%",
    alignSelf: "center",
  },
  sectionHeaderWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
    paddingTop: theme.spacing[3],
    paddingBottom: theme.spacing[2],
    backgroundColor: theme.colors.background.primary,
  },
  sectionTitle: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
    letterSpacing: 0.2,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border.light,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: theme.spacing[12],
    gap: theme.spacing[2],
  },
  loadingText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: theme.spacing[12],
    paddingHorizontal: theme.spacing[4],
  },
  emptyTitle: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
    marginTop: theme.spacing[2],
  },
  emptySubtitle: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
    textAlign: "center",
    marginTop: 4,
  },
  emptyHint: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.primary[600],
    textAlign: "center",
    marginTop: theme.spacing[2],
  },
  suggestionsContainer: {
    paddingTop: theme.spacing[2],
    paddingBottom: theme.spacing[3],
  },
  suggestionsHeading: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[2],
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing[2],
  },
  popularChip: {
    backgroundColor: theme.colors.surface.secondary,
    paddingHorizontal: theme.spacing[3],
    paddingVertical: 7,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  popularChipText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.secondary,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
    marginVertical: theme.spacing[4],
  },
});