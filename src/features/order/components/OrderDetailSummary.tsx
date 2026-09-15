import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "@/themes";
import type { UserOrderQueryOrder } from "../order.types";

interface OrderDetailSummaryProps {
  order: UserOrderQueryOrder;
}

const formatCurrency = (amount?: number | string | null) => {
  const num = Number(amount ?? 0);
  return `₹${isNaN(num) ? "0.00" : num.toFixed(2)}`;
};

export const OrderDetailSummary = React.memo(function OrderDetailSummary({
  order,
}: OrderDetailSummaryProps) {
  const items = Array.isArray(order?.items)
    ? order.items
    : Array.isArray((order as any)?.orderItems)
    ? (order as any).orderItems
    : [];

  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionHeading}>Order Summary</Text>

      <View style={styles.itemsList}>
        {items.map((item: any, idx: number) => {
          const name = item?.name || item?.itemName || `Item #${idx + 1}`;
          const quantity = Number(item?.quantity ?? 1);
          const price = Number(item?.price ?? item?.itemPrice ?? 0);
          const key = item?.id ? String(item.id) : `summary-item-${idx}`;

          return (
            <View style={styles.itemRow} key={key}>
              <Text style={styles.itemName}>
                {quantity} × {name}
              </Text>
              <Text style={styles.itemPrice}>
                {formatCurrency(price * quantity)}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.divider} />

      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Subtotal</Text>
        <Text style={styles.summaryValue}>
          {formatCurrency(order.subtotal)}
        </Text>
      </View>

      {Boolean(order.deliveryCharge) && (
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Delivery Fee</Text>
          <Text style={styles.summaryValue}>
            {formatCurrency(order.deliveryCharge)}
          </Text>
        </View>
      )}

      {Boolean(order.taxAmount) && (
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Taxes & Charges</Text>
          <Text style={styles.summaryValue}>
            {formatCurrency(order.taxAmount)}
          </Text>
        </View>
      )}

      <View style={[styles.summaryRow, styles.summaryTotalRow]}>
        <Text style={styles.summaryTotalLabel}>Total Amount</Text>
        <Text style={styles.summaryTotalValue}>
          {formatCurrency(order.totalAmount)}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: colors.surface.primary,
    borderRadius: radius.md,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing[2],
  },
  sectionHeading: {
    fontSize: typography.size.sm,
    fontFamily: typography.family.bold,
    color: colors.text.primary,
    marginBottom: 4,
  },
  itemsList: {
    gap: 6,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemName: {
    flex: 1,
    fontSize: typography.size.sm,
    fontFamily: typography.family.regular,
    color: colors.text.primary,
  },
  itemPrice: {
    fontSize: typography.size.sm,
    fontFamily: typography.family.medium,
    color: colors.text.primary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: 4,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: typography.size.sm,
    fontFamily: typography.family.regular,
    color: colors.text.secondary,
  },
  summaryValue: {
    fontSize: typography.size.sm,
    fontFamily: typography.family.medium,
    color: colors.text.primary,
  },
  summaryTotalRow: {
    marginTop: 4,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  summaryTotalLabel: {
    fontSize: typography.size.base,
    fontFamily: typography.family.bold,
    color: colors.text.primary,
  },
  summaryTotalValue: {
    fontSize: typography.size.base,
    fontFamily: typography.family.bold,
    color: colors.primary[600],
  },
});
