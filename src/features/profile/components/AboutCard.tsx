import { memo } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

interface AboutCardProps {
  title: string;
  description: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  onPress?: () => void;
}

function AboutCard({
  title,
  description,
  icon,
  onPress,
}: AboutCardProps) {
  return (
    // FIX: Removed the <Card> component wrapper to eliminate unwanted margins/shadows
    <Pressable
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: pressed ? "#F3F4F6" : theme.colors.surface.primary }
      ]}
      android_ripple={{ color: "#F3F4F6" }}
      onPress={onPress}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={24}
          color={theme.colors.primary[500]}
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text numberOfLines={2} style={styles.description}>
          {description}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color={theme.colors.primary[500]}
      />
    </Pressable>
  );
}

export default memo(AboutCard);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: theme.spacing[4],   // Keeps consistent inner vertical height
    paddingHorizontal: theme.spacing[4], // Lines up content beautifully
    gap: theme.spacing[3],
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F0F4FF",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontFamily: theme.typography.family.medium, // Using your design theme values over raw strings
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
});
