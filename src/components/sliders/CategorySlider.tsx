import { StyleSheet, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import CategoryChip from "../ui/CategoryChip";
import CategoryChipSkeleton from "../skeleton/CategoryChipSkeleton";
import { theme } from "@/themes";

export interface Category {
  id: string;
  name: string;
  image: string;
  emoji: string;
  count: number;
}

interface CategorySliderProps {
  data: Category[];
  selectedId?: string;
  onSelect: (id: string) => void;
  loading?: boolean;
}

export default function CategorySlider({
  data,
  selectedId,
  onSelect,
  loading = false,
}: CategorySliderProps) {
  if (loading) {
    return (
      <FlashList
        horizontal
        data={Array.from({ length: 6 })}
        keyExtractor={(_, i) => `cat-skeleton-${i}`}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={() => <CategoryChipSkeleton />}
      />
    );
  }

  return (
    <FlashList
      horizontal
      data={data}
      keyExtractor={(item) => item.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      renderItem={({ item }) => (
        <CategoryChip
          name={item.name}
          image={item.image}
          emoji={item.emoji}
          count={item.count}
          selected={selectedId === item.id}
          onPress={() => onSelect(item.id)}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    gap: theme.spacing[3],
    paddingBottom: theme.spacing[2],
    paddingTop: theme.spacing[0],

  },
  separator: {
    width: theme.spacing[3],
  },
});
