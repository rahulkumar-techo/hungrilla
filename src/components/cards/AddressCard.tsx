import Ionicons from "@react-native-vector-icons/ionicons";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

export interface AddressCardProps {
  type: "Home" | "Work" | "Other";
  title: string;
  address: string;
  isDefault?: boolean;
  isSelected?: boolean;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function AddressCard({
  type,
  title,
  address,
  isDefault = false,
  isSelected = false,
  onPress,
  onEdit,
  onDelete,
}: AddressCardProps) {
  const handleDelete = () => {
    Alert.alert(
      "Delete Address",
      "Are you sure you want to delete this address?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: onDelete,
        },
      ]
    );
  };

  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: theme.colors.primary[100] }}
      style={({ pressed }) => [
        styles.card,
        isSelected && styles.selectedCard,
        pressed && styles.pressed,
      ]}
    >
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

              {isDefault ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Default</Text>
                </View>
              ) : isSelected ? (
                <View style={[styles.badge, styles.selectedBadge]}>
                  <Text
                    style={[styles.badgeText, styles.selectedBadgeText]}
                  >
                    Selected
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.actionsRow}>
              {onEdit && (
                <Pressable
                  hitSlop={8}
                  onPress={onEdit}
                  style={styles.iconButton}
                >
                  <Ionicons
                    name="create-outline"
                    size={20}
                    color={theme.colors.text.secondary}
                  />
                </Pressable>
              )}

              {onDelete && (
                <Pressable
                  hitSlop={8}
                  onPress={handleDelete}
                  style={styles.iconButton}
                >
                  <Ionicons
                    name="trash-outline"
                    size={20}
                    color={theme.colors.danger[500]}
                  />
                </Pressable>
              )}
            </View>
          </View>

          <Text numberOfLines={2} style={styles.address}>
            {address}
          </Text>
        </View>
      </View>
    </Pressable>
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
    padding: theme.spacing[4],
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },

  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },

  selectedCard: {
    borderColor: theme.colors.primary[500],
    borderWidth: 2,
    backgroundColor: theme.colors.primary[50],
  },

  container: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.primary[50],
  },

  content: {
    flex: 1,
    marginLeft: theme.spacing[4],
    minWidth: 0,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: theme.spacing[2],
    flexWrap: "wrap",
  },

  title: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  badge: {
    marginLeft: theme.spacing[2],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 4,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.success[50],
  },

  badgeText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.success[600],
  },

  selectedBadge: {
    backgroundColor: theme.colors.primary[100],
  },

  selectedBadgeText: {
    color: theme.colors.primary[600],
  },

  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
  },

  iconButton: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 18,
  },

  address: {
    marginTop: theme.spacing[2],
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    lineHeight: 20,
    color: theme.colors.text.secondary,
  },
});