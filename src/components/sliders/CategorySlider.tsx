import React, { memo, useCallback } from "react";
import { StyleSheet, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import CategoryChip from "../ui/CategoryChip";
import CategoryChipSkeleton from "../skeleton/CategoryChipSkeleton";
import { theme } from "@/themes";

export interface Category {
  id: string;
  name: string;
  image: string; // always a resolvable url now — no icon fallback
  count: number;
}

interface CategorySliderProps {
  data: Category[];
  selectedId?: string;
  onSelect: (id: string) => void;
  loading?: boolean;
}

function CategorySlider({
  data,
  selectedId,
  onSelect,
  loading = false,
}: CategorySliderProps) {
  const renderSeparator = useCallback(() => <View style={styles.separator} />, []);
  const skeletonKeyExtractor = useCallback((_: any, i: number) => `cat-skeleton-${i}`, []);
  const itemKeyExtractor = useCallback((item: Category) => item.id, []);
  const renderSkeletonItem = useCallback(() => <CategoryChipSkeleton />, []);

  const renderCategoryItem = useCallback(({ item }: { item: Category }) => (
    <CategoryChip
      name={item.name}
      image={item.image}
      selected={selectedId === item.id}
      onPress={() => onSelect(item.id)}
    />
  ), [selectedId, onSelect]);

  if (loading) {
    return (
      <FlashList
        horizontal
        data={Array.from({ length: 6 })}
        keyExtractor={skeletonKeyExtractor}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={renderSeparator}
        renderItem={renderSkeletonItem}
      />
    );
  }

  return (
    <FlashList
      horizontal
      data={data}
      keyExtractor={itemKeyExtractor}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
      ItemSeparatorComponent={renderSeparator}
      renderItem={renderCategoryItem}
    />
  );
}

export default memo(CategorySlider);

const styles = StyleSheet.create({
  content: {
    // paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[2],
    paddingTop: theme.spacing[2],
  },
  separator: {
    width: theme.spacing[3],
  },
});