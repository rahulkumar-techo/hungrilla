import { FlashList } from "@shopify/flash-list";
import { memo } from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import ProductCard from "@/components/cards/MenuCard";
import { Menu } from "@/features/menus";
import { theme } from "@/themes";

interface PopularProductsSectionProps {
  title?: string;
  products: Menu[];
  onSeeAll?: () => void;
}
const GAP = theme.layout.cardGap;
function PopularProductsSection({
  title = "Popular Near You",
  products,
  onSeeAll,
}: PopularProductsSectionProps) {
  const renderItem = ({ item, index }: { item: Menu; index: number }) => (
    <View
      style={[
        styles.item,
        index % 2 === 0
          ? { marginRight: GAP / 2 } // left column
          : { marginLeft: GAP / 2 }, // right column
      ]}
    >
      <ProductCard menu={item} />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>

        {onSeeAll && (
          <Pressable hitSlop={8} onPress={onSeeAll}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        )}
      </View>

      <FlashList
        data={products}
        horizontal
        scrollEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => item.id?.toString() ?? `${item.name}-${index}`}
        contentContainerStyle={styles.content}
        renderItem={renderItem}
      />
    </View>
  );
}

export default memo(PopularProductsSection);

const styles = StyleSheet.create({
  container: {
    marginTop: theme.layout.sectionGap,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing[4],
  },

  title: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xl,
    color: theme.colors.text.primary,
  },

  seeAll: {
    color: theme.colors.primary[500],
    fontFamily: theme.typography.family.medium,
  },

  content: {
    paddingBottom: theme.spacing[6],

  },

  item: {
    width: 180,
  },
});