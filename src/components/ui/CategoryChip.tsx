import React, { memo, useCallback } from "react";
import { Pressable, StyleSheet, Text, View, Vibration } from "react-native";
import { Image as ExpoImage } from "expo-image";
import { theme } from "@/themes";

type CategoryChipProps = {
  name: string;
  image: string; // always required now — falls back to a default url upstream
  selected?: boolean;
  onPress?: () => void;
};

function CategoryChip({
  name,
  image,
  selected = false,
  onPress,
}: CategoryChipProps) {
  const handlePressAction = useCallback(() => {
    Vibration.vibrate(40);
    if (onPress) onPress();
  }, [onPress]);

  return (
    <Pressable
      onPress={handlePressAction}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <ExpoImage
        source={{ uri: image }}
        style={[styles.image, selected && styles.imageSelected]}
        contentFit="cover"
        transition={150}
      />

      <Text
        style={[styles.name, selected && styles.selectedText]}
        numberOfLines={1}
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
  pressed: {
    opacity: 0.7,
  },
});