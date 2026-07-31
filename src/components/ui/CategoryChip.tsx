import React, { memo, useCallback } from "react";
import { Pressable, StyleSheet, Text, View, Vibration } from "react-native";
import { Image as ExpoImage } from "expo-image";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

type CategoryChipProps = {
  name: string;
  image?: string;
  iconName: string;
  count: number;
  selected?: boolean;
  onPress?: () => void;
};

function CategoryChip({
  name,
  image,
  iconName,
  count,
  selected = false,
  onPress,
}: CategoryChipProps) {
  const hasImage = Boolean(image && image.trim() !== "");

  const handlePressAction = useCallback(() => {
    Vibration.vibrate(40); // Works reliably on your physical Motorola Stylus hardware
    if (onPress) onPress();
  }, [onPress]);

  return (
    <Pressable
      onPress={handlePressAction}
      style={({ pressed }) => [
        styles.container,
        selected && styles.selected,
        pressed && styles.pressed
      ]}
    >
      {hasImage ? (
        <ExpoImage source={{ uri: image }} style={styles.image} />
      ) : (
        <View
          style={[
            styles.iconContainer,
            selected && styles.iconContainerSelected,
          ]}
        >
          <Ionicons
            name={(iconName as any) || "restaurant"}
            size={18}
            // FIXED: Added proper nested color dictionary depth resolution
            color={selected ? theme.colors.white : theme.colors.primary[500]}
          />
        </View>
      )}

      <View style={styles.textContainer}>
        <Text
          style={[styles.name, selected && styles.selectedText]}
          numberOfLines={1}
        >
          {name}
        </Text>
        <Text style={[styles.count, selected && styles.selectedCount]}>
          {count} item{count !== 1 ? "s" : ""}
        </Text>
      </View>
    </Pressable>
  );
}

export default memo(CategoryChip);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    // FIXED: Ensured all spacing keys resolve safely using index integers
    gap: theme.spacing[2],
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.radius.full ?? 99,
    backgroundColor: theme.colors.surface.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    height: 52,
    minWidth: 110,
  },
  selected: {
    // FIXED: Routed selection states directly down into active [500] theme tokens
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
  },
  image: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: theme.colors.surface.secondary ?? "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainerSelected: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  textContainer: {
    justifyContent: "center",
  },
  name: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.sm ?? 14,
    color: theme.colors.text.primary,
    maxWidth: 90,
  },
  selectedText: {
    color: theme.colors.white,
  },
  count: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.xs ?? 11,
    color: theme.colors.text.secondary,
    marginTop: 1,
  },
  selectedCount: {
    color: "rgba(255,255,255,0.85)",
  },
  pressed: {
    opacity: 0.85,
  },
});
