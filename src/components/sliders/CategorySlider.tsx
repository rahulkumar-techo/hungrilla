import React, { memo, useMemo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import CategoryChip from "../ui/CategoryChip";
import CategoryChipSkeleton from "../skeleton/CategoryChipSkeleton";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";

export interface Category {
  id: string;
  name: string;
  image: string;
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
  const { isSmallMobile, isTablet, isDesktop } = useDeviceType();

  const scrollPadding = useMemo(() => {
    if (isSmallMobile) return theme.spacing[2];
    if (isTablet || isDesktop) return theme.spacing[6];
    return theme.spacing[4];
  }, [isSmallMobile, isTablet, isDesktop]);

  const separatorWidth = useMemo(() => {
    if (isSmallMobile) return 8;
    if (isTablet || isDesktop) return 16;
    return theme.spacing[3];
  }, [isSmallMobile, isTablet, isDesktop]);

  if (loading) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: scrollPadding },
        ]}
        nestedScrollEnabled={true}
        keyboardShouldPersistTaps="handled"
      >
        {Array.from({ length: isTablet ? 8 : 6 }).map((_, i) => (
          <React.Fragment key={`cat-skeleton-${i}`}>
            <CategoryChipSkeleton />
            {i < (isTablet ? 7 : 5) && (
              <View style={[styles.separator, { width: separatorWidth }]} />
            )}
          </React.Fragment>
        ))}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: scrollPadding },
      ]}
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
          {index < data.length - 1 && (
            <View style={[styles.separator, { width: separatorWidth }]} />
          )}
        </React.Fragment>
      ))}
    </ScrollView>
  );
}

export default memo(CategorySlider);

const styles = StyleSheet.create({
  content: {
    paddingBottom: theme.spacing[2],
    paddingTop: theme.spacing[2],
    alignItems: "center",
  },
  separator: {
    width: theme.spacing[3],
  },
});