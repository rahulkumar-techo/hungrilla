import { StyleSheet, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import Chip from "../ui/Chip";
import { theme } from "@/themes";

export interface Category {
  id: string;
  name: string;
}

interface CategorySliderProps {
  data: Category[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

export default function CategorySlider({
  data,
  selectedId,
  onSelect,
}: CategorySliderProps) {
  return (
    <FlashList
      horizontal
      data={data}
      keyExtractor={(item) => item.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      renderItem={({ item }) => (
        <Chip
          label={item.name}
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
    paddingVertical: theme.spacing[4],
  },
  separator: {
    width: theme.spacing[3],
  },
});