import { Pressable, StyleSheet, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";

import ProductCard, { ProductCardProps } from "@/components/cards/ProductCard";
import { theme } from "@/themes";

/* ─── Types ─── */
interface Props {
  title: string;
  products: ProductCardProps[];
  onSeeAll?: () => void;
}
const GAP = theme.layout.cardGap;
/* ─── Component ─── */
export default function ProductsSection({
  title,
  products,
  onSeeAll,
}: Props) {
  const renderItem = ({ item ,index}: { item: ProductCardProps,index:number }) => (
    <View  style={[
      styles.item,
      index % 2 === 0
        ? { marginRight: GAP / 2 } // left column
        : { marginLeft: GAP / 2 }, // right column
    ]}>
      <ProductCard
        id={item.id}
        image={item.image}
        name={item.name}
        restaurant={item.restaurant}
        price={item.price}
        rating={item.rating}
        isFavorite={item.isFavorite}
        onPress={item.onPress}
        onFavoritePress={item.onFavoritePress}
      />
    </View>
  );

  const keyExtractor = (item: ProductCardProps) => item.id;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>

        {onSeeAll && (
          <Pressable onPress={onSeeAll}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        )}
      </View>

      {/* Grid */}
      <FlashList
        data={products}
        numColumns={2}
        scrollEnabled={false}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.content}
        renderItem={renderItem}
        overrideItemLayout={(layout) => {
          layout.span = 1;
        }}
      />
    </View>
  );
}

/* ─── Styles ─── */
const styles = StyleSheet.create({
  container: {
    marginTop: theme.layout.sectionGap,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing[4],
    // paddingHorizontal: theme.layout.screenPadding,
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
    // paddingHorizontal: theme.layout.cardGap / 2,
    paddingTop: theme.layout.cardGap / 2,
    paddingBottom: theme.spacing[6],

  },

  row: {
    gap: theme.layout.cardGap, // Horizontal gap between columns
  },

  item: {
    flex: 1,
    marginBottom: theme.layout.cardGap, // Vertical gap
  },
});