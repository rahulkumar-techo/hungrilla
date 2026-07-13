import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import ProductCard, { ProductCardProps } from "@/components/cards/ProductCard";
import { theme } from "@/themes";

/* ─── Types ─── */
interface Props {
  title: string;
  products: ProductCardProps[];
  onSeeAll?: () => void;
}

/* ─── Component ─── */
export default function ProductsSection({
  title,
  products,
  onSeeAll,
}: Props) {
  const renderItem = ({ item }: { item: ProductCardProps }) => (
    <View style={styles.item}>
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
        onAddPress={item.onAddPress}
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
      <FlatList
        data={products}
        numColumns={2}
        scrollEnabled={false}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.content}
        columnWrapperStyle={styles.row}
        renderItem={renderItem}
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
    gap: theme.layout.cardGap,
    paddingBottom: theme.spacing[6],
  },

  row: {
    gap: theme.layout.cardGap,
  },

  item: {
    flex: 1,
  },
});