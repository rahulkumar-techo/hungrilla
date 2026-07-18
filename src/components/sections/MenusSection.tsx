import { FlashList } from "@shopify/flash-list";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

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
  isLoading?: boolean;
}

const GAP = theme.layout.cardGap;

export default function MenuSection({
  title,
  menus,
  restaurantId,
  restaurantName,
  onMenuPress,
  onSeeAll,
  isLoading = false,
}: Props) {


  const renderItem = ({
    item,
    index,
  }: {
    item: Menu;
    index: number;
  }) => (
    <View
      style={[
        styles.item,
        index % 2 === 0
          ? { marginRight: GAP / 2 }
          : { marginLeft: GAP / 2 },
      ]}
    >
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

      <FlashList
        data={menus}
        numColumns={2}
        // @ts-ignore
        estimatedItemSize={260}
        scrollEnabled={false}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        overrideItemLayout={(layout) => {
          layout.span = 1;
        }}
        ListFooterComponent={
          isLoading ? (
            <View style={styles.loadingFooter}>
              <ActivityIndicator size="small" color={theme.colors.primary[500]} />
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          ) : null
        }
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
    paddingTop: theme.layout.cardGap / 2,
    paddingBottom: theme.spacing[6],
  },

  item: {
    flex: 1,
    marginBottom: theme.layout.cardGap,
  },

  loadingFooter: {
    paddingVertical: theme.spacing[4],
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: theme.spacing[2],
  },

  loadingText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
});