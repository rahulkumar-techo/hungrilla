import { Image, StyleSheet, Text, View } from "react-native";

import Card from "@/components/cards/Card";
import { theme } from "@/themes";
import type { CartItem } from "@/store/cart.store";

interface OrderSummaryProps {
  items: CartItem[];
  deliveryFee: number;
  total: number;
  discount?: number;
  couponCode?: string | null;
}

export default function OrderSummary({
  items,
  deliveryFee,
  total,
  discount = 0,
  couponCode,
}: OrderSummaryProps) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <Card style={styles.card}>
      <Text style={styles.heading}>Order Summary</Text>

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

      <View style={styles.row}>
        <Text style={styles.label}>Subtotal</Text>
        <Text style={styles.value}>₹{subtotal.toFixed(2)}</Text>
      </View>

      {discount > 0 && couponCode && (
        <View style={styles.row}>
          <Text style={styles.label}>
            Discount ({couponCode})
          </Text>
          <Text style={styles.discountValue}>-₹{discount.toFixed(2)}</Text>
        </View>
      )}

      <View style={styles.row}>
        <Text style={styles.label}>Delivery Fee</Text>
        <Text style={styles.value}>₹{deliveryFee.toFixed(2)}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.row}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing[5],
  },
  heading: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[4],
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
    width: 52,
    height: 52,
    borderRadius: theme.radius.md,
    overflow: "hidden",
    backgroundColor: theme.colors.info[50],
  },
  image: {
    width: 52,
    height: 52,
  },
  imagePlaceholder: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
  },
  imagePlaceholderText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.primary[500],
  },
  itemBody: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },
  itemMeta: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.secondary,
  },
  itemPrice: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
    marginVertical: theme.spacing[4],
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing[3],
  },
  label: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  value: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  discountValue: {
    fontFamily: theme.typography.family.medium,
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
    fontSize: theme.typography.size.base,
    color: theme.colors.primary[500],
  },
});
