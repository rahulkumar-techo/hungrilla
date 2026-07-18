import { useState } from "react";
import { useRouter } from "expo-router";

import Screen from "@/components/layout/Screen";
import PopularProductsSection from "@/components/sections/PopularProductsSection";
import ProductsSection from "@/components/sections/ProductsSection";
import CategorySlider from "@/components/sliders/CategorySlider";
import Header from "@/components/ui/Header";
import SearchBar from "@/components/ui/SearchBar";
import { products } from "../../../dummy/popular";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/buttons/Button";
import FilterModal from "@/components/ui/FilterModal";
import { FILTERS } from "../../../dummy/filters";
import { theme } from "@/themes";
import Chip from "@/components/ui/Chip";
import { useUserStore } from "@/store/user.store";
import Container from "@/components/layout/Container";

export const categories = [
  { id: "all", name: "🍽️ All" },
  { id: "1", name: "🍕 Pizza" },
  { id: "2", name: "🍔 Burger" },
  { id: "3", name: "🍣 Sushi" },
  { id: "4", name: "🌮 Taco" },
  { id: "5", name: "🍜 Noodles" },
  { id: "6", name: "🥗 Healthy" },
  { id: "7", name: "🍰 Dessert" },
  { id: "8", name: "☕ Coffee" },
  { id: "9", name: "🥤 Drinks" },
];

export default function Home() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredProducts =
    selectedCategory === "all"
      ? products
      : products.filter((item) => item.categoryId === selectedCategory);

  const [showFilters, setShowFilters] = useState(false);

  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);

  const toggleFilter = (value: string) => {
    setSelectedFilters((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  };
  const profile = useUserStore((state) => state.profile);

  return (
    <Screen scroll
      stickyHeaderIndices={[2]}
    >
      <Container>
        <Header
          userName={profile?.fullName ?? ""}
          location="Darbhanga, Bihar"
          notificationCount={20}
          onNotificationPress={() => router.push("/notifications")}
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
                <View key={section.title} style={styles.section}>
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
                  // style={{ flex: 1 }}
                  onPress={() => setSelectedFilters([])}
                />

                <Button
                  title="Apply"
                  // style={{ flex: 1 }}
                  onPress={() => {
                    setShowFilters(false);
                    console.log(selectedFilters);
                  }}
                />
              </View>
            </FilterModal>
          }
        />

        <CategorySlider
          data={categories}
          selectedId={selectedCategory}
          onSelect={setSelectedCategory}
        />

        <PopularProductsSection
          title="🔥 Popular Near You"
          products={products.slice(0, 6)}
        />

        <ProductsSection
          title={
            categories.find((c) => c.id === selectedCategory)?.name ?? "Products"
          }
          products={filteredProducts}
        />
      </Container>
    </Screen>
  );
}

const styles = StyleSheet.create({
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