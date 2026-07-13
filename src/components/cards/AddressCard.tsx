import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import Card from "./Card";
import { theme } from "@/themes";

export interface AddressCardProps {
  type: "Home" | "Work" | "Other";
  title: string;
  address: string;
  isDefault?: boolean;
  onPress?: () => void;
  onEdit?: () => void;
}

export default function AddressCard({
  type,
  title,
  address,
  isDefault = false,
  onPress,
  onEdit,
}: AddressCardProps) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <Ionicons
            name={getIcon(type)}
            size={22}
            color={theme.colors.primary[500]}
          />
        </View>

        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>{title}</Text>

              {isDefault && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    Default
                  </Text>
                </View>
              )}
            </View>

            <Pressable
              hitSlop={8}
              onPress={onEdit}
            >
              <Ionicons
                name="create-outline"
                size={20}
                color={theme.colors.text.secondary}
              />
            </Pressable>
          </View>

          <Text
            numberOfLines={2}
            style={styles.address}
          >
            {address}
          </Text>
        </View>
      </View>
    </Card>
  );
}

function getIcon(type: AddressCardProps["type"]) {
  switch (type) {
    case "Home":
      return "home";

    case "Work":
      return "business";

    default:
      return "location";
  }
}

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing[4],
  },

  container: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
  },

  content: {
    flex: 1,
    marginLeft: theme.spacing[4],
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: theme.spacing[2],
  },

  title: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  badge: {
    marginLeft: theme.spacing[2],
    backgroundColor: theme.colors.success[50],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },

  badgeText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.success[600],
  },

    address: {
        marginTop: theme.spacing[2],
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.sm,
        lineHeight: 20,
        color: theme.colors.text.secondary,
    },
});