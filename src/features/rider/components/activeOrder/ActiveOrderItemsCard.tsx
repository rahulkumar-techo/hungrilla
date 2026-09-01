import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "@/themes";
import { DeliveryOrderItem } from "../../api/rider-api.type";

interface ActiveOrderItemsCardProps {
  items?: DeliveryOrderItem[];
  totalAmount?: number;
}

export default function ActiveOrderItemsCard({
  items,
  totalAmount = 0,
}: ActiveOrderItemsCardProps) {
  return (
    <View style={styles.itemsCard}>
      <View style={styles.itemsHeader}>
        <Text style={styles.itemsHeaderTitle}>Order Items</Text>
        <Text style={styles.itemsTotalText}>
          Collect:{" "}
          <Text style={{ color: theme.colors.success[600] }}>
            ₹{totalAmount}
          </Text>
        </Text>
      </View>

      {items?.map((item: DeliveryOrderItem, idx: number) => {
        const isVeg = item.vegOrNonVeg === "Veg";
        const dotColor = isVeg ? "#16A34A" : "#DC2626";

        return (
          <View key={item.id || idx}>
            <View style={styles.itemRow}>
              <View style={[styles.vegDotBox, { borderColor: dotColor }]}>
                <View
                  style={[styles.vegDot, { backgroundColor: dotColor }]}
                />
              </View>

              <View style={styles.itemDetails}>
                <Text style={styles.itemName}>
                  {item.name} <Text style={styles.itemQty}>× {item.quantity}</Text>
                </Text>
                {item.description ? (
                  <Text style={styles.itemDesc} numberOfLines={1}>
                    {item.description}
                  </Text>
                ) : null}
              </View>

              <Text style={styles.itemPrice}>
                ₹{item.price * item.quantity}
              </Text>
            </View>

            {idx < (items?.length ?? 1) - 1 && (
              <View style={styles.subDivider} />
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  itemsCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
    gap: 10,
  },
  itemsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    paddingBottom: 8,
  },
  itemsHeaderTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  itemsTotalText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  vegDotBox: {
    width: 12,
    height: 12,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 2,
  },
  vegDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  itemDetails: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 13,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  itemQty: {
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  itemDesc: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
  },
  itemPrice: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  subDivider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
    marginVertical: 4,
  },
});
