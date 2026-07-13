import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import Card from "./Card";
import { theme } from "@/themes";

export interface PaymentCardProps {
  type: "Visa" | "Mastercard" | "RuPay" | "UPI" | "Wallet";
  holderName: string;
  cardNumber: string;
  expiry?: string;
  isDefault?: boolean;
  onPress?: () => void;
  onEdit?: () => void;
}

export default function PaymentCard({
  type,
  holderName,
  cardNumber,
  expiry,
  isDefault = false,
  onPress,
  onEdit,
}: PaymentCardProps) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <Ionicons
            name={getIcon(type)}
            size={24}
            color={theme.colors.primary[500]}
          />
        </View>

        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Text style={styles.type}>
                {type}
              </Text>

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

          <Text style={styles.number}>
            •••• •••• •••• {cardNumber}
          </Text>

          <View style={styles.footer}>
            <Text style={styles.name}>
              {holderName}
            </Text>

            {expiry && (
              <Text style={styles.expiry}>
                Exp {expiry}
              </Text>
            )}
          </View>
        </View>
      </View>
    </Card>
  );
}

function getIcon(type: PaymentCardProps["type"]) {
  switch (type) {
    case "Visa":
      return "card-outline";

    case "Mastercard":
      return "card-outline";

    case "RuPay":
      return "card-outline";

    case "UPI":
      return "phone-portrait-outline";

    case "Wallet":
      return "wallet-outline";

    default:
      return "card-outline";
  }
}

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing[4],
  },

  container: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconContainer: {
    width: 56,
    height: 56,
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
    justifyContent: "space-between",
    alignItems: "center",
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: theme.spacing[2],
  },

  type: {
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

  number: {
    marginTop: theme.spacing[2],
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.secondary,
    letterSpacing: 1,
  },

  footer: {
    marginTop: theme.spacing[3],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  name: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

    expiry: {
        fontFamily: theme.typography.family.medium,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.secondary,
    },
});