import Ionicons from "@react-native-vector-icons/ionicons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import Card from "./Card";
import { theme } from "@/themes";

export interface OrderCardProps {
  image: string;
  restaurant: string;
  items: string;
  orderId: string;
  status: string;
  total: number;
  date: string;
  onPress?: () => void;
  onReorder?: () => void;
}

export default function OrderCard({
  image,
  restaurant,
  items,
  orderId,
  status,
  total,
  date,
  onPress,
  onReorder,
}: OrderCardProps) {
  const statusColor = getStatusColor(status);

  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <Image
          source={{ uri: image }}
          style={styles.image}
        />

        <View style={styles.content}>
          <View style={styles.header}>
            <Text
              numberOfLines={1}
              style={styles.restaurant}
            >
              {restaurant}
            </Text>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusColor + "15" },
              ]}
            >
              <Text
                style={[
                  styles.status,
                  { color: statusColor },
                ]}
              >
                {status}
              </Text>
            </View>
          </View>

          <Text
            numberOfLines={2}
            style={styles.items}
          >
            {items}
          </Text>

          <Text style={styles.orderId}>
            {orderId}
          </Text>

          <View style={styles.footer}>
            <View>
              <Text style={styles.date}>
                {date}
              </Text>

              <Text style={styles.total}>
                ₹{total}
              </Text>
            </View>

            <Pressable
              style={styles.button}
              onPress={onReorder}
            >
              <Ionicons
                name="refresh"
                size={18}
                color={theme.colors.white}
              />

              <Text style={styles.buttonText}>
                Reorder
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Card>
  );
}

function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "delivered":
      return theme.colors.success[500];

    case "cancelled":
      return theme.colors.danger[500];

    case "preparing":
      return theme.colors.warning[500];

    case "on the way":
      return theme.colors.info[500];

    default:
      return theme.colors.primary[500];
  }
}

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing[4],
  },

  row: {
    flexDirection: "row",
  },

  image: {
    width: 90,
    height: 90,
    borderRadius: theme.radius.md,
  },

  content: {
    flex: 1,
    marginLeft: theme.spacing[4],
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  restaurant: {
    flex: 1,
    marginRight: theme.spacing[2],
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  statusBadge: {
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 4,
  },

  status: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
  },

  items: {
    marginTop: 6,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

  orderId: {
    marginTop: 6,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.tertiary,
  },

  footer: {
    marginTop: theme.spacing[3],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },

  date: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

  total: {
    marginTop: 2,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.primary[500],
  },

  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing[3],
    height: 38,
  },

    buttonText: {
        marginLeft: 6,
        fontFamily: theme.typography.family.semiBold,
        fontSize: theme.typography.size.sm,
        color: theme.colors.white,
    },
});