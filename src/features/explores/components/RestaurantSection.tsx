import { useRouter } from "expo-router";
import { FlashList, ListRenderItem } from "@shopify/flash-list";
import { memo, useCallback } from "react";
import { StyleSheet, Text, TextStyle, View } from "react-native";

import { theme } from "@/themes";
import { Restaurant } from "../explore.types";
import { ExploreRestaurantCard } from "./ExploreRestaurantCard";

interface Props {
  title: string;
  data: Restaurant[];
  onPressItem?: (item: Restaurant) => void;
}

const Separator = memo(() => (
  <View style={styles.separator} />
));

Separator.displayName = "RestaurantSectionSeparator";

function RestaurantSection({ title, data, onPressItem }: Props) {
  const router = useRouter();

  const handlePress = useCallback(
    (item: Restaurant) => {
      if (onPressItem) {
        onPressItem(item);
      } else {
        router.push({
          pathname: `/menu/[id]`,
          params: { id: item.id, rest_id_fromExplore: item.id },
        });
      }
    },
    [onPressItem, router]
  );

  const renderItem = useCallback<ListRenderItem<Restaurant>>(
    ({ item }) => (
      <ExploreRestaurantCard
        restaurant={item}
        onPress={() => handlePress(item)}
      />
    ),
    [handlePress]
  );


  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>

        <Text style={styles.seeAll}>See All</Text>
      </View>

      <FlashList
        horizontal
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        // estimatedItemSize={310}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={styles.list}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
}

export default memo(RestaurantSection);

const styles = StyleSheet.create({
  container: {
    marginTop: theme.spacing[6],
  },

  header: {
    paddingHorizontal: theme.layout.screenPadding,
    marginBottom: theme.spacing[3],

    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: theme.typography.size.xl,
    fontWeight:
      theme.typography.weight.semiBold as TextStyle["fontWeight"],
  },

  seeAll: {
    color: theme.colors.primary[500],
    fontWeight: "600",
  },

  list: {
    paddingHorizontal: theme.layout.screenPadding,
  },

  separator: {
    width: theme.spacing[4],
  },
});