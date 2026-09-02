import React, { memo } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { Image as ExpoImage } from "expo-image";
import { theme } from "@/themes";

type CategoryChipProps = {
  name: string;
  image: string;
  selected?: boolean;
  onPress?: () => void;
};

function CategoryChip({
  name,
  image,
  selected = false,
  onPress,
}: CategoryChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.container}
      hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
    >
      <ExpoImage
        source={{ uri: image }}
        style={[styles.image, selected && styles.imageSelected]}
        contentFit="cover"
        transition={0}
        pointerEvents="none"
        recyclingKey={image}
      />

      <Text
        style={[styles.name, selected && styles.selectedText]}
        numberOfLines={1}
        pointerEvents="none"
      >
        {name}
      </Text>
    </Pressable>
  );
}

export default memo(CategoryChip);

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: theme.spacing[1],
    width: 68,
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.surface.secondary ?? "#F3F4F6",
  },
  imageSelected: {
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
  },
  name: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.xs ?? 12,
    color: theme.colors.text.primary,
    textAlign: "center",
  },
  selectedText: {
    color: theme.colors.primary[500],
  },
});