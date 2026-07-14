// src/features/profile/components/HelpSupportCard.tsx

import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import Card from "@/components/cards/Card";
import { theme } from "@/themes";

interface HelpSupportCardProps {
  title: string;
  description: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  onPress?: () => void;
}

function HelpSupportCard({
  title,
  description,
  icon,
  onPress,
}: HelpSupportCardProps) {
  return (
    <Card style={styles.card}>
      <Pressable
        style={styles.container}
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
    </Card>
  );
}

export default memo(HelpSupportCard);

const styles = StyleSheet.create({
  card: {
    padding: 0,
    marginBottom: theme.spacing[4],
    overflow: "hidden",
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: theme.spacing[4],
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF5ED",
    marginRight: theme.spacing[4],
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.text.secondary,
  },
});