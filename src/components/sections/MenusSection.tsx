import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import MenuCard from "@/components/cards/MenuCard";
import ProductCardSkeleton from "@/components/skeleton/ProductCardSkeleton";

import { theme } from "@/themes";
import { Menu } from "@/features/menus";
import { useDeviceType } from "@/hooks/useDeviceType";

interface Props {
  title: string;
  menus: Menu[];
  restaurantId?: string;
  restaurantName?: string;
  onMenuPress?: (menu: Menu) => void;
  onSeeAll?: () => void;
  loading?: boolean;
}

const GAP = theme.layout.cardGap;
const SKELETON_COUNT = 4;

export default function MenuSection({
  title,
  menus,
  restaurantId,
  restaurantName,
  onMenuPress,
  onSeeAll,
  loading = false,
}: Props) {

  const { isTablet } = useDeviceType();

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.itemWrapper}>
      <MenuCard
        menu={item as Menu}
        restaurantId={restaurantId}
        restaurantName={restaurantName}
        onPress={() => onMenuPress?.(item as Menu)}
      />
    </View>
  );

  const renderSkeleton = () => (
    <View style={styles.itemWrapper}>
      <ProductCardSkeleton />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>

        {onSeeAll && !loading && (
          <Pressable onPress={onSeeAll}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        data={loading ? (Array.from({ length: SKELETON_COUNT }) as any[]) : menus}
        numColumns={isTablet ? 4 : 2}
        scrollEnabled={false}

        keyExtractor={(item, index) =>
          loading ? `skeleton-${index}` : (item as Menu).id.toString()
        }
        renderItem={loading ? renderSkeleton : renderItem}
        contentContainerStyle={styles.content}
        columnWrapperStyle={styles.columnWrapper}

        // PERFORMANCE OPTIMIZATION
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={10}
        removeClippedSubviews
        updateCellsBatchingPeriod={16}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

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
    paddingTop: GAP / 2,
    paddingBottom: theme.spacing[6],
  },
  columnWrapper: {
    gap: GAP,
    marginBottom: GAP,
  },
  itemWrapper: {
    flex: 1,
  },
});
