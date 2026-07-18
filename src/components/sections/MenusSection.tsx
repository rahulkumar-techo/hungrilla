import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import MenuCard from "@/components/cards/MenuCard";

import { theme } from "@/themes";
import { Menu } from "@/features/menus";

interface Props {
  title: string;
  menus: Menu[];
  restaurantId?: string;
  restaurantName?: string;
  onMenuPress?: (menu: Menu) => void;
  onSeeAll?: () => void;
}

const GAP = theme.layout.cardGap;

export default function MenuSection({
  title,
  menus,
  restaurantId,
  restaurantName,
  onMenuPress,
  onSeeAll,
}: Props) {
  
  // Clean renderItem: letting FlatList distribute width evenly across flex: 1 cells
  const renderItem = ({ item }: { item: Menu }) => (
    <View style={styles.itemWrapper}>
      <MenuCard
        menu={item}
        restaurantId={restaurantId}
        restaurantName={restaurantName}
        onPress={() => onMenuPress?.(item)}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>

        {onSeeAll && (
          <Pressable onPress={onSeeAll}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        data={menus}
        numColumns={2}
        scrollEnabled={false} // Prevents gesture conflicts inside parent ScrollView
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        columnWrapperStyle={styles.columnWrapper} // Handles the horizontal grid gutter perfectly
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
    gap: GAP,              // Adds perfect gaps between the left and right card items
    marginBottom: GAP,     // Replaces item marginBottom to prevent row-overlapping glitches
  },

  itemWrapper: {
    flex: 1,               // Forces FlatList to divide column widths exactly 50/50
  },
});
