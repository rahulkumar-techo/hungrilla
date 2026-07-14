import { memo } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import Card from "@/components/cards/Card";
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

export default memo(AboutCard);

const styles = StyleSheet.create({
  card: {
    padding: 0,
    marginBottom: theme.spacing[3],
    overflow: "hidden",
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: theme.spacing[4],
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
    fontWeight: "600",
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.text.secondary,
  },
});
