import { useState } from "react";
import { router } from "expo-router";

import Screen from "@/components/layout/Screen";
import SearchBar from "@/components/ui/SearchBar";

import ExploreMap from "@/features/explores/components/ExploreMap";
import FullScreenMap from "@/features/explores/components/FullScreenMap";
import RestaurantSection from "@/features/explores/components/RestaurantSection";

import { featuredRestaurants } from "../../../dummy/restaurants";

export default function Explore() {
  const [mapVisible, setMapVisible] = useState(false);

  return (
    <>
      <Screen scroll>
        <SearchBar
          onPress={() => router.push("/search")}
          onFilterPress={() => {}}
        />

        <ExploreMap onPress={() => setMapVisible(true)} />

        <RestaurantSection
          title="Nearby Restaurants"
          data={featuredRestaurants}
        />

        <RestaurantSection
          title="Fast Delivery"
          data={featuredRestaurants}
        />

        <RestaurantSection
          title="Top Rated"
          data={featuredRestaurants}
        />
      </Screen>

      <FullScreenMap
        visible={mapVisible}
        onClose={() => setMapVisible(false)}
      />
    </>
  );
}