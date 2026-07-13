import { useState } from "react";
import { useRouter } from "expo-router";

import Screen from "@/components/layout/Screen";
import PopularProductsSection from "@/components/sections/PopularProductsSection";
import ProductsSection from "@/components/sections/ProductsSection";
import CategorySlider from "@/components/sliders/CategorySlider";
import Header from "@/components/ui/Header";
import SearchBar from "@/components/ui/SearchBar";
import { products } from "../../../dummy/popular";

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

  return (
    <Screen scroll
      stickyHeaderIndices={[2]}
    >
      <Header
        userName="Abhay Kumar"
        location="Darbhanga, Bihar"
        notificationCount={20}
      />

      <SearchBar
        onPress={() => router.push("/search")}
        onFilterPress={() => { }}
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
    </Screen>
  );
}