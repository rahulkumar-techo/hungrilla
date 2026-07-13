import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

interface HeaderProps {
  userName: string;
  location: string;
  notificationCount?: number;
  onLocationPress?: () => void;
  onNotificationPress?: () => void;
}

export default function Header({
  userName,
  location,
  notificationCount = 0,
  onLocationPress,
  onNotificationPress,
}: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.label}>Deliver to</Text>

        <Pressable
          style={styles.locationRow}
          onPress={onLocationPress}
        >
          <Ionicons
            name="location"
            size={theme.icon.sm}
            color={theme.colors.primary[500]}
          />

          <Text
            numberOfLines={1}
            style={styles.location}
          >
            {location}
          </Text>

          <Ionicons
            name="chevron-down"
            size={16}
            color={theme.colors.text.secondary}
          />
        </Pressable>

        <Text style={styles.greeting}>
          Hello, {userName} 👋
        </Text>
      </View>

      <Pressable
        onPress={onNotificationPress}
        style={styles.notificationButton}
      >
        <Ionicons
          name="notifications-outline"
          size={24}
          color={theme.colors.text.primary}
        />

        {notificationCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {notificationCount > 99 ? "99+" : notificationCount}
            </Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 72,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: theme.colors.background.primary,
  },

  left: {
    flex: 1,
    marginRight: theme.spacing[4],
  },

  label: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[1],
  },

  location: {
    flex: 1,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },

  greeting: {
    marginTop: theme.spacing[1],
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.primary,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    ...theme.shadow.sm,
  },

  badge: {
    position: "absolute",
    top: 2,
    right: 2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: theme.colors.danger[500],
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },

  badgeText: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: 10,
  },
});