import { memo } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

/* ─── Types ─── */
export interface SearchResultItemProps {
  id: string;
  image: string;
  title: string;
  subtitle: string;           // e.g. "Dish" or "4.3 (2.7K+) • 40-45 mins • Bariatu"
  highlightText?: string;    // Text to highlight in title (e.g. "Pizza")
  onPress?: () => void;
}

/* ─── Constants ─── */
const IMAGE_SIZE = 64;

/* ─── Helpers ─── */
const HighlightedTitle = memo(
  ({ title, highlight }: { title: string; highlight?: string }) => {
    if (!highlight) {
      return <Text style={styles.title}>{title}</Text>;
    }

    const parts = title.split(new RegExp(`(${highlight})`, "gi"));

    return (
      <Text style={styles.title}>
        {parts.map((part, index) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <Text key={index} style={styles.highlight}>
              {part}
            </Text>
          ) : (
            <Text key={index}>{part}</Text>
          )
        )}
      </Text>
    );
  }
);

/* ─── Sub-components ─── */
const ResultImage = memo(({ uri }: { uri: string }) => (
  <Image source={{ uri }} style={styles.image} resizeMode="cover" />
));

/* ─── Main Component ─── */
function SearchResultItem({
  image,
  title,
  subtitle,
  highlightText,
  onPress,
}: SearchResultItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <ResultImage uri={image} />

      <View style={styles.content}>
        <HighlightedTitle title={title} highlight={highlightText} />
        <Text numberOfLines={1} style={styles.subtitle}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

export default memo(SearchResultItem);

/* ─── Styles ─── */
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: theme.spacing[3],
    // paddingHorizontal: theme.spacing[4],
    gap: theme.spacing[4],
    // backgroundColor: theme.colors.surface.primary,
  },

  pressed: {
    opacity: theme.opacity.pressed,
    backgroundColor: theme.colors.surface.secondary,
  },

  image: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface.disabled,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    gap: 2,
  },

  title: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  highlight: {
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },

  subtitle: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
});