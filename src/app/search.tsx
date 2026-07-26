import { Pressable, SectionList, StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import Ionicons from "@react-native-vector-icons/ionicons";

import Screen from "@/components/layout/Screen";
import SearchBar from "@/components/ui/SearchBar";
import { theme } from "@/themes";
import SearchResultItem from "@/components/cards/SearchResultItem";

import {useRestaurants} from "@/features/search/hooks/useSearchQuery.hook"

/* ─── Types ─── */
interface SearchResult {
  id: string;
  image: string;
  title: string;
  subtitle: string;
}

interface Section {
  title: string;
  data: SearchResult[];
}

/* ─── Dummy Data ─── */
// const SEARCH_DATA: Section[] = [
//   {
//     title: "SUGGESTIONS",
//     data: [
//       {
//         id: "s1",
//         image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
//         title: "Pizza",
//         subtitle: "Dish",
//       },
//     ],
//   },
//   {
//     title: "RESTAURANTS RELEVANT FOR 'PIZZA'",
//     data: [
//       {
//         id: "r1",
//         image: "https://images.unsplash.com/photo-1513104890138-7c749659a591",
//         title: "Pizza Hut",
//         subtitle: "⭐ 4.3 (2.7K+) • 40-45 mins • Bariatu",
//       },
//       {
//         id: "r2",
//         image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002",
//         title: "La Pino'z Pizza",
//         subtitle: "⭐ 4.0 (3.1K+) • 55-65 mins • Lalpur",
//       },
//       {
//         id: "r3",
//         image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb",
//         title: "Brunch Italiano",
//         subtitle: "⭐ 4.6 (69) • 45-50 mins • Brunch Italiano",
//       },
//       {
//         id: "r4",
//         image: "https://images.unsplash.com/photo-1488477181946-6428a0291777",
//         title: "Oven Story Pizza",
//         subtitle: "⭐ 4.3 (4.3K+) • 50-60 mins • Kokar",
//       },
//       {
//         id: "r5",
//         image: "https://images.unsplash.com/photo-1464306076886-da185f6a9d05",
//         title: "Bread N Butter",
//         subtitle: "⭐ 4.8 (843) • 60-70 mins • Lalpur",
//       },
//     ],
//   },
//   {
//     title: "MORE RESULTS MATCHING YOUR QUERY",
//     data: [
//       {
//         id: "m1",
//         image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c",
//         title: "Margherita Pizza",
//         subtitle: "Dish",
//       },
//       {
//         id: "m2",
//         image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
//         title: "Non-Veg Pizza Combo",
//         subtitle: "Dish",
//       },
//     ],
//   },
// ];

/* ─── Component ─── */
export default function Search() {
  const router = useRouter();
  const [search, setSearch] = useState("Pizz");
  const [searchRestaurant,setSearchRestaurant] = useState(
    {cityId:"",isOpen:false}
  );

   const {data:searchRestaurantResults,isLoading:searchingRestraurant} = useRestaurants(searchRestaurant)


  const handleProductPress = (id: string) => {
    // router.push(`/product/${id}`);
  };

  const renderItem = ({ item }: { item: SearchResult }) => (
    <SearchResultItem
      id={item.id}
      image={item.image}
      title={item.title}
      subtitle={item.subtitle}
      highlightText={search}
      onPress={() => handleProductPress(item.id)}
    />
  );

  const renderSectionHeader = ({ section }: { section: Section }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <View style={styles.sectionLine} />
    </View>
  );

  const keyExtractor = (item: SearchResult) => item.id;

  return (
    <Screen>
      {/* Header */}
      <View style={styles.headerRow}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons
            name="arrow-back"
            size={24}
            color={theme.colors.text.primary}
          />
        </Pressable>

        <Text style={styles.headerTitle}>Search for dishes & restaurants</Text>
      </View>

      {/* Search Bar */}
      <SearchBar
        value={search}
        onChangeText={setSearch}
        onFilterPress={() => {}}
        onVoicePress={() => {}}
      />

      {/* Results */}
      <SectionList
        sections={[]}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        contentContainerStyle={styles.listContent}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.empty}> No Service/No results found</Text>
        }
      />
    </Screen>
  );
}

/* ─── Styles ─── */
const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    marginBottom: theme.spacing[3],
  },

  headerTitle: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },

  listContent: {
    paddingBottom: theme.spacing[1],
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.md,
  },

  sectionTitle: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.secondary,
    letterSpacing: 0.5,
  },

  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border.light,
  },

  empty: {
    textAlign: "center",
    marginTop: theme.spacing[8],
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.secondary,
  },
});