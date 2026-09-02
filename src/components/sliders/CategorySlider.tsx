import React, { memo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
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

const CategoryItem = memo(function CategoryItem({
  item,
  isSelected,
  onSelect,
}: {
  item: Category;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  const handlePress = React.useCallback(() => {
    onSelect(item.id);
  }, [item.id, onSelect]);

  return (
    <CategoryChip
      name={item.name}
      image={item.image}
      selected={isSelected}
      onPress={handlePress}
    />
  );
});

function CategorySlider({
  data,
  selectedId,
  onSelect,
  loading = false,
}: CategorySliderProps) {
  if (loading) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
        nestedScrollEnabled={true}
        keyboardShouldPersistTaps="handled"
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <React.Fragment key={`cat-skeleton-${i}`}>
            <CategoryChipSkeleton />
            {i < 5 && <View style={styles.separator} />}
          </React.Fragment>
        ))}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
      nestedScrollEnabled={true}
      keyboardShouldPersistTaps="handled"
      decelerationRate="fast"
    >
      {data.map((item, index) => (
        <React.Fragment key={item.id}>
          <CategoryItem
            item={item}
            isSelected={selectedId === item.id}
            onSelect={onSelect}
          />
          {index < data.length - 1 && <View style={styles.separator} />}
        </React.Fragment>
      ))}
    </ScrollView>
  );
}

export default memo(CategorySlider);

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[2],
    paddingTop: theme.spacing[2],
    alignItems: "center",
  },
  separator: {
    width: theme.spacing[3],
  },
});