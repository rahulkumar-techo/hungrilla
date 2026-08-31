import { memo } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

/**
 * Props for the HelpSupportCard component.
 */
interface HelpSupportCardProps {
  /** Main action title (e.g., "Live Chat", "Call Support") */
  title: string;
  /** Explanatory subtitle or contact detail */
  description: string;
  /** Ionicons glyph name for the action badge */
  icon: React.ComponentProps<typeof Ionicons>["name"];
  /** Callback triggered when the card is pressed */
  onPress?: () => void;
}

/**
 * HelpSupportCard Component
 *
 * Renders an interactive support contact channel row matching the AboutCard visual design system:
 * - Unified rounded surface container
 * - Circular branded icon badge
 * - Typography-aligned title & subtitle
 * - Primary colored chevron indicator
 */
function HelpSupportCard({
  title,
  description,
  icon,
  onPress,
}: HelpSupportCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: pressed ? "#F3F4F6" : theme.colors.surface.primary },
      ]}
      android_ripple={{ color: "#F3F4F6" }}
      onPress={onPress}
    >
      {/* Icon Badge Container */}
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={22}
          color={theme.colors.primary[500]}
        />
      </View>

      {/* Title & Description Text Block */}
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text numberOfLines={2} style={styles.description}>
          {description}
        </Text>
      </View>

      {/* Forward Navigation Chevron */}
      <Ionicons
        name="chevron-forward"
        size={20}
        color={theme.colors.primary[500]}
      />
    </Pressable>
  );
}

export default memo(HelpSupportCard);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: theme.spacing[4],
    paddingHorizontal: theme.spacing[4],
    gap: theme.spacing[3],
    backgroundColor: theme.colors.surface.primary,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontFamily: theme.typography.family.medium,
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