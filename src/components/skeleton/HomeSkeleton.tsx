import { ScrollView, StyleSheet, View } from "react-native";

import SearchBarSkeleton from "./SearchBarSkeleton";
import BannerSkeleton from "./BannerSkeleton";
import CategoryChipSkeleton from "./CategoryChipSkeleton";
import ProductCardSkeleton from "./ProductCardSkeleton";
import Skeleton from "./Skeleton";

import { theme } from "@/themes";

const HomeSkeleton = () => {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {/* Address */}
      <View style={styles.address}>
        <Skeleton width={80} height={14} />
        <Skeleton width={180} height={22} />
      </View>

      {/* Search */}
      <SearchBarSkeleton />

      {/* Banner */}
      <BannerSkeleton />

      {/* Categories */}
      <View style={styles.section}>
        <Skeleton width={140} height={22} />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <CategoryChipSkeleton key={index} />
          ))}
        </ScrollView>
      </View>

      {/* Popular */}
      <View style={styles.section}>
        <Skeleton width={160} height={22} />

        <View style={styles.grid}>
          {Array.from({ length: 4 }).map((_, index) => (
            <View key={index} style={styles.card}>
              <ProductCardSkeleton />
            </View>
          ))}
        </View>
      </View>

      {/* Recommended */}
      <View style={styles.section}>
        <Skeleton width={180} height={22} />

        <View style={styles.grid}>
          {Array.from({ length: 2 }).map((_, index) => (
            <View key={index} style={styles.card}>
              <ProductCardSkeleton />
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default HomeSkeleton;

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing[6],
    paddingBottom: theme.spacing[24],
    gap: theme.spacing[8],
  },

  address: {
    gap: theme.spacing[1],
  },

  section: {
    gap: theme.spacing[4],
  },

  categories: {
    gap: theme.spacing[2],
    paddingRight: theme.spacing[6],
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: theme.spacing[6],
  },

  card: {
    width: "48%",
  },
});