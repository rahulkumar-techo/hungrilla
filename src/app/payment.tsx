// src/app/payment.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Button } from "@/components/buttons/Button";
import Card from "@/components/cards/Card";
import TextField from "@/components/form/TextField";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import OrderSummary from "@/features/payment/components/OrderSummary";
import PaymentMethodCard from "@/features/payment/components/PaymentMethodCard";

import type {
  CreateOrderRequest,
  OrderItem,
  PaymentMethod as ApiPaymentMethod,
} from "@/features/order/order.types";
import {
  formatAddress,
  useSelectedAddress,
} from "@/store/address.store";
import { getTotalItems, useCart } from "@/store/cart.store";
import {
  DELIVERY_FEE,
  type PaymentMethod,
} from "@/store/order.store";
import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";
import { useCreateOrder } from "@/features/order/hooks/useCreateOrderhook";

const METHODS: { method: PaymentMethod; subtitle?: string }[] = [
  { method: "UPI", subtitle: "Google Pay, PhonePe, Paytm" },
  { method: "Card", subtitle: "Credit / Debit card" },
  { method: "COD", subtitle: "Pay with cash on delivery" },
];

// UI-level payment method -> API payment method
const PAYMENT_METHOD_MAP: Record<PaymentMethod, ApiPaymentMethod> = {
  UPI: "online",
  Card: "online",
  COD: "cod",
};

export default function Payment() {
  const router = useRouter();

  const items = useCart((s) => s.items);
  const profile = useUserStore((s) => s.user);
  const totalItems = useCart((s) => getTotalItems(s));
  const address = useSelectedAddress();
  const clearCart = useCart((s) => s.clearCart);

  // console.log(profile)

  const { mutate: createOrder, isPending: placing } = useCreateOrder();

  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [orderPlaced, setOrderPlaced] = useState(false);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const total = subtotal + DELIVERY_FEE;

  // Guard: cannot pay without items or a delivery address.
  useEffect(() => {
    if (!orderPlaced && (items.length === 0 || !address)) {
      router.replace("/cart");
    }
  }, [items.length, address, orderPlaced, router]);

  if (items.length === 0 || !address) return null;

  const validateCard = () => {
    const next: Record<string, string> = {};

    const digits = cardNumber.replace(/\s/g, "");
    if (!digits) next.cardNumber = "Card number is required";
    else if (!/^\d{16}$/.test(digits))
      next.cardNumber = "Enter a valid 16-digit card number";

    if (!cardExpiry.trim()) next.cardExpiry = "Expiry is required";
    else if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim()))
      next.cardExpiry = "Use MM/YY format";

    if (!cardCvv.trim()) next.cardCvv = "CVV is required";
    else if (!/^\d{3,4}$/.test(cardCvv.trim()))
      next.cardCvv = "Enter a valid CVV";

    setCardErrors(next);
    return Object.keys(next).length === 0;
  };

  /**
   * Validates profile/location completeness and maps store state into the
   * shape the API expects. Returns null (and surfaces an alert) if the
   * order cannot be built yet.
   */
  const buildOrderPayload = (): CreateOrderRequest | null => {
    if (!profile?.id || !profile.name || !profile.phone) {
      Alert.alert(
        "Profile incomplete",
        "Please add your name and phone number before placing an order.",
      );
      router.push("/profile/edit");
      return null;
    }

    const orderItems: OrderItem[] = items.map((item) => ({
      id: Number(item.id),
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    return {
      userId: profile.id,
      customerName: profile.name,
      customerPhone: profile.phone,
      customerLocation: {
        lat: profile.currentLocation!.lat,
        lng: profile.currentLocation!.lng,
      },
      items: orderItems,
      subtotal,
      deliveryCharge: DELIVERY_FEE,
      totalAmount: total,
      deliveryAddress: formatAddress(address),
      pinCode: address.pincode,
      paymentMethod: PAYMENT_METHOD_MAP[method],
      paymentStatus: "pending",
      orderStatus: "placed",
    };
  };

  const handlePlaceOrder = () => {
    if (method === "Card" && !validateCard()) return;

    const payload = buildOrderPayload();
    if (!payload) return;

    // console.log(buildOrderPayload())

    createOrder(payload, {
      onSuccess: (response) => {
        setOrderPlaced(true);
        clearCart();
        console.log("response ===============>", JSON.stringify(response.order, null, 2))
        router.replace({
          pathname: "/orderConfirmed",
          params: {
            order: JSON.stringify(response.order),
          },
        });
      },

      onError: (error) => {
        Alert.alert(
          "Order failed",
          error.message || "Something went wrong. Please try again.",
        );
      },
    });
  };

  return (
    <Screen>
      <ScreenHeader title="Payment" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Delivery address */}
        <Pressable
          style={styles.addressCard}
          onPress={() => router.push("/addresses")}
        >
          <View style={styles.addressIcon}>
            <Ionicons
              name="location"
              size={20}
              color={theme.colors.primary[500]}
            />
          </View>
          <View style={styles.addressContent}>
            <Text style={styles.addressTitle}>
              Deliver to · {address.type}
            </Text>
            <Text style={styles.addressLine} numberOfLines={1}>
              {formatAddress(address)}
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={theme.colors.text.tertiary}
          />
        </Pressable>

        {/* Order summary */}
        <OrderSummary
          items={items}
          deliveryFee={DELIVERY_FEE}
          total={total}
        />

        {/* Payment methods */}
        <Text style={styles.sectionTitle}>Payment Method</Text>

        {METHODS.map(({ method: m, subtitle }) => (
          <PaymentMethodCard
            key={m}
            method={m}
            subtitle={subtitle}
            selected={method === m}
            onPress={() => setMethod(m)}
          />
        ))}

        {method === "Card" && (
          <Card style={styles.cardForm}>
            <TextField
              label="Card Number"
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              onChangeText={setCardNumber}
              error={cardErrors.cardNumber}
              keyboardType="number-pad"
              maxLength={19}
            />
            <View style={styles.cardRow}>
              <View style={styles.cardHalf}>
                <TextField
                  label="Expiry"
                  placeholder="MM/YY"
                  value={cardExpiry}
                  onChangeText={setCardExpiry}
                  error={cardErrors.cardExpiry}
                  keyboardType="number-pad"
                  maxLength={5}
                />
              </View>
              <View style={styles.cardHalf}>
                <TextField
                  label="CVV"
                  placeholder="123"
                  value={cardCvv}
                  onChangeText={setCardCvv}
                  error={cardErrors.cardCvv}
                  keyboardType="number-pad"
                  maxLength={4}
                  secureTextEntry
                />
              </View>
            </View>
          </Card>
        )}

        <View style={styles.spacer} />
      </ScrollView>

      {/* Payment footer */}
      <View style={styles.footer}>
        <View style={styles.footerRow}>
          <Text style={styles.footerLabel}>
            {totalItems} item{totalItems > 1 ? "s" : ""}
          </Text>
          <Text style={styles.footerTotal}>₹{total.toFixed(2)}</Text>
        </View>
        <Button
          title={method === "COD" ? "Place Order" : "Pay & Place Order"}
          size="lg"
          loading={placing}
          onPress={handlePlaceOrder}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingVertical: theme.spacing[5],
  },
  addressCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    padding: theme.spacing[4],
    marginBottom: theme.spacing[5],
  },
  addressIcon: {
    width: 44,
    height: 44,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
  },
  addressContent: {
    flex: 1,
    marginLeft: theme.spacing[3],
  },
  addressTitle: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  addressLine: {
    marginTop: 2,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  sectionTitle: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[3],
  },
  cardForm: {
    marginBottom: theme.spacing[5],
  },
  cardRow: {
    flexDirection: "row",
    gap: theme.spacing[3],
  },
  cardHalf: {
    flex: 1,
  },
  spacer: {
    height: theme.spacing[2],
  },
  footer: {
    padding: theme.spacing[5],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    backgroundColor: theme.colors.surface.primary,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing[3],
  },
  footerLabel: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  footerTotal: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.primary[500],
  },
});