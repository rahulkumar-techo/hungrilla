import React from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import Card from "@/components/cards/Card";
import { theme } from "@/themes";
import type { CartItem } from "@/store/cart.store";
import type { BillCalculationResult } from "@/apis/checkout.api";
import { useUserStore } from "@/store/user.store";

interface OrderSummaryProps {
  items: CartItem[];
  deliveryFee?: number;
  total?: number;
  discount?: number;
  couponCode?: string | null;
  bill?: BillCalculationResult | null;
  isCalculating?: boolean;
}

export default function OrderSummary({
  items,
  deliveryFee = 40,
  total,
  discount = 0,
  couponCode,
  bill,
  isCalculating = false,
}: OrderSummaryProps) {
  // Use backend calculated values if provided, else fallback gracefully
  const itemTotal = bill?.itemTotal ?? items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const finalDeliveryFee = bill?.deliveryCharge ?? deliveryFee;
  const finalDiscount = Math.max(bill?.couponDiscount || 0, discount || 0);
  const packagingFee = bill?.packagingCharge ?? 0;
  const platformFee = bill?.platformFee ?? 0;
  const surgeFee = bill?.surgeFee ?? 0;
  const taxBreakdown = bill?.taxBreakdown;
  const totalTax = taxBreakdown?.totalTax ?? 0;
  const finalGrandTotal = bill?.grandTotal ?? total ?? Math.max(0, itemTotal + finalDeliveryFee + totalTax + packagingFee + platformFee + surgeFee - finalDiscount);
  const totalSavings = Math.max(bill?.totalSavings || 0, finalDiscount, discount);
  const user = useUserStore((s) => s.user);

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Order Summary</Text>
        {isCalculating && (
          <View style={styles.calculatingBadge}>
            <ActivityIndicator size="small" color={theme.colors.primary[500]} />
            <Text style={styles.calculatingText}>Updating bill...</Text>
          </View>
        )}
      </View>

      {/* Cart Items List */}
      <View style={styles.items}>
        {items.map((item) => (
          <View key={item.id} style={styles.itemRow}>
            <View style={styles.imageWrapper}>
              {item.image ? (
                <Image
                  source={{ uri: item.image }}
                  style={styles.image}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.imagePlaceholderText}>
                    {item.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.itemBody}>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.itemMeta}>
                ₹{item.price.toFixed(2)} × {item.quantity}
              </Text>
            </View>

            <Text style={styles.itemPrice}>
              ₹{(item.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.divider} />

      {/* Bill Breakdown (Real-time Backend Calculation) */}
      <Text style={styles.billDetailsHeader}>Bill Details</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Item Total</Text>
        <Text style={styles.value}>₹{itemTotal.toFixed(2)}</Text>
      </View>

      {finalDiscount > 0 && (
        <View style={styles.row}>
          <View style={styles.labelWithTag}>
            <Text style={styles.label}>
              Coupon Discount{couponCode ? ` (${couponCode})` : ""}
            </Text>
            {Boolean(couponCode) && (
              <View style={styles.couponTag}>
                <Text style={styles.couponTagText}>{couponCode}</Text>
              </View>
            )}
          </View>
          <Text style={styles.discountValue}>-₹{finalDiscount.toFixed(2)}</Text>
        </View>
      )}

      <View style={styles.row}>
        <Text style={styles.label}>Delivery Partner Fee</Text>
        <Text style={finalDeliveryFee === 0 ? styles.freeDeliveryText : styles.value}>
          {finalDeliveryFee === 0 ? "FREE" : `₹${finalDeliveryFee.toFixed(2)}`}
        </Text>
      </View>

      {packagingFee > 0 && (
        <View style={styles.row}>
          <Text style={styles.label}>Restaurant Packaging</Text>
          <Text style={styles.value}>₹{packagingFee.toFixed(2)}</Text>
        </View>
      )}

      {platformFee > 0 && (
        <View style={styles.row}>
          <Text style={styles.label}>Platform Fee</Text>
          <Text style={styles.value}>₹{platformFee.toFixed(2)}</Text>
        </View>
      )}

      {surgeFee > 0 && (
        <View style={styles.row}>
          <Text style={styles.label}>Surge Fee</Text>
          <Text style={styles.value}>₹{surgeFee.toFixed(2)}</Text>
        </View>
      )}

      {totalTax > 0 && (
        <View style={styles.row}>
          <View>
            <Text style={styles.label}>Taxes & GST</Text>
            {taxBreakdown && (
              <Text style={styles.taxSubtext}>
                CGST ({taxBreakdown.cgstRate}%) + SGST ({taxBreakdown.sgstRate}%)
              </Text>
            )}
          </View>
          <Text style={styles.value}>₹{totalTax.toFixed(2)}</Text>
        </View>
      )}

      <View style={styles.divider} />

      {/* Grand Total */}
      <View style={styles.row}>
        <Text style={styles.totalLabel}>To Pay</Text>
        <Text style={styles.totalValue}>₹{finalGrandTotal.toFixed(2)}</Text>
      </View>

      {/* Savings Notification Badge */}
      {totalSavings > 0 && (
        <View style={styles.savingsBanner}>
          <Ionicons name="sparkles" size={16} color="#16A34A" />
          <Text style={styles.savingsText}>
            {user?.name}! You saved ₹{totalSavings.toFixed(2)} on this order
            {couponCode ? ` with ${couponCode}` : ""}.
          </Text>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing[5],
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing[4],
  },
  heading: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },
  calculatingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  calculatingText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.primary[600],
  },
  items: {
    gap: theme.spacing[3],
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[3],
  },
  imageWrapper: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.md,
    overflow: "hidden",
    backgroundColor: theme.colors.info[50],
  },
  image: {
    width: 48,
    height: 48,
  },
  imagePlaceholder: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
  },
  imagePlaceholderText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.primary[500],
  },
  itemBody: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  itemMeta: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.secondary,
  },
  itemPrice: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
    marginVertical: theme.spacing[3],
  },
  billDetailsHeader: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[3],
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing[2],
  },
  labelWithTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  label: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  couponTag: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  couponTagText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "#16A34A",
  },
  taxSubtext: {
    fontSize: 10,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
    marginTop: 1,
  },
  value: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  freeDeliveryText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.sm,
    color: "#16A34A",
  },
  discountValue: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.sm,
    color: "#16A34A",
  },
  totalLabel: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },
  totalValue: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.primary[500],
  },
  savingsBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F0FDF4",
    borderColor: "#BBF7D0",
    borderWidth: 1,
    borderRadius: theme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: theme.spacing[3],
  },
  savingsText: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#15803D",
    flex: 1,
  },
});
