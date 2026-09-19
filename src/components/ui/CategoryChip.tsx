import React, { memo, useMemo } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { Image as ExpoImage } from "expo-image";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";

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
  const { isSmallMobile, isTablet, isDesktop } = useDeviceType();

  const chipDimensions = useMemo(() => {
    if (isSmallMobile) {
      return { containerWidth: 60, imageSize: 48, fontSize: 11 };
    }
    if (isTablet || isDesktop) {
      return { containerWidth: 78, imageSize: 64, fontSize: 13 };
    }
    return { containerWidth: 68, imageSize: 56, fontSize: 12 };
  }, [isSmallMobile, isTablet, isDesktop]);

  const imageSource = React.useMemo(() => ({ uri: image }), [image]);

  return (
    <Pressable
      onPress={onPress}
      style={[styles.container, { width: chipDimensions.containerWidth }]}
      hitSlop={HIT_SLOP}
    >
      <ExpoImage
        source={imageSource}
        style={[
          selected ? styles.imageActive : styles.image,
          {
            width: chipDimensions.imageSize,
            height: chipDimensions.imageSize,
            borderRadius: chipDimensions.imageSize / 2,
          },
        ]}
        contentFit="cover"
        transition={0}
        pointerEvents="none"
        recyclingKey={image}
      />

      <Text
        style={[
          selected ? styles.nameActive : styles.name,
          { fontSize: chipDimensions.fontSize },
        ]}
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
  },
  image: {
    backgroundColor: theme.colors.surface.secondary ?? "#F3F4F6",
  },
  imageActive: {
    backgroundColor: theme.colors.surface.secondary ?? "#F3F4F6",
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
  },
  name: {
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
    textAlign: "center",
  },
  nameActive: {
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.primary[500],
    textAlign: "center",
  },
});