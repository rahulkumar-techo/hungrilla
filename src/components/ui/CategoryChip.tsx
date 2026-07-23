import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image as ExpoImage } from "expo-image";
import { theme } from "@/themes";

type CategoryChipProps = {
  name: string;
  image?: string;
  emoji?: string;
  count: number;
  selected?: boolean;
  onPress?: () => void;
};

export default function CategoryChip({
  name,
  image,
  emoji,
  count,
  selected = false,
  onPress,
}: CategoryChipProps) {
  const hasImage = Boolean(image && image.trim() !== "");

  return (
    <Pressable
      onPress={onPress}
      style={[styles.container, selected && styles.selected]}
    >
      {hasImage ? (
        <ExpoImage source={{ uri: image }} style={styles.image} />
      ) : (
        <View
          style={[
            styles.emojiContainer,
            selected && styles.emojiContainerSelected,
          ]}
        >
          <Text style={styles.emoji}>
            {emoji || getEmojiForCategory(name) || "🍽️"}
          </Text>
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

function getEmojiForCategory(name: string): string {
  const map: Record<string, string> = {
    Pizza: "🍕",
    Burger: "🍔",
    Rolls: "🌯",
    Beverages: "🥤",
    Desserts: "🍰",
    Combos: "🍱",
    Starters: "🍟",
    Biryani: "🍛",
    Chinese: "🥡",
    "South Indian": "🥞",
    Snacks: "🍿",
    "Main Course": "🍽️",
    Sides: "🍗",
    Specials: "⭐",
    All: "🍽️",
  };
  return map[name] || "🍽️";
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    height: 52,
    minWidth: 100,
  },
  selected: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
  },
  image: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.full,
  },
  emojiContainer: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.secondary,
    justifyContent: "center",
    alignItems: "center",
  },
  emojiContainerSelected: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  emoji: {
    fontSize: 20,
  },
  textContainer: {
    justifyContent: "center",
    gap: theme.spacing[0],
  },
  name: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
    maxWidth: 80,
  },
  selectedText: {
    color: theme.colors.white,
  },
  count: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.secondary,
  },
  selectedCount: {
    color: "rgba(255,255,255,0.8)",
  },
});
