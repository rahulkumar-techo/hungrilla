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

const HIT_SLOP = { top: 8, bottom: 8, left: 6, right: 6 } as const;

function CategoryChip({
  name,
  image,
  selected = false,
  onPress,
}: CategoryChipProps) {
  const imageSource = React.useMemo(() => ({ uri: image }), [image]);

  return (
    <Pressable
      onPress={onPress}
      style={styles.container}
      hitSlop={HIT_SLOP}
    >
      <ExpoImage
        source={imageSource}
        style={selected ? styles.imageActive : styles.image}
        contentFit="cover"
        transition={0}
        pointerEvents="none"
        recyclingKey={image}
      />

      <Text
        style={selected ? styles.nameActive : styles.name}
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
  imageActive: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.surface.secondary ?? "#F3F4F6",
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
  },
  name: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.xs ?? 12,
    color: theme.colors.text.primary,
    textAlign: "center",
  },
  nameActive: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.xs ?? 12,
    color: theme.colors.primary[500],
    textAlign: "center",
  },
});