import { memo } from "react";
import {
    FlatList,
    ListRenderItem,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import ProductCard, { ProductCardProps } from "@/components/cards/ProductCard";
import { theme } from "@/themes";

interface PopularProductsSectionProps {
  title?: string;
  products: ProductCardProps[];
  onSeeAll?: () => void;
}

function PopularProductsSection({
  title = "Popular Near You",
  products,
  onSeeAll,
}: PopularProductsSectionProps) {
  const renderItem: ListRenderItem<ProductCardProps> = ({ item }) => (
    <View style={styles.item}>
      <ProductCard {...item} />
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

      <FlatList
        data={products}
        horizontal
        scrollEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => item.id ?? `${item.name}-${index}`}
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
    paddingHorizontal: theme.layout.screenPadding,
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
    gap: theme.layout.cardGap,
  },

  item: {
    width: 180,
  },
});