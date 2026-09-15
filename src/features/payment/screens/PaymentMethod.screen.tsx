// src/features/payment/screens/PaymentMethod.screen.tsx
import React, { useMemo } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View, Pressable, ActivityIndicator } from "react-native";

import { Button } from "@/components/buttons/Button";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import MethodRow from "@/features/payment/components/payment-method/MethodDrow";
import StepHeader from "@/features/payment/components/StepHeader";
import { usePayment } from "@/features/payment/hooks/usePayment";
import { theme } from "@/themes";
import type { PaymentMethod } from "@/store/order.store";

type CheckoutStatus = "idle" | "placing_order" | "processing_payment";

const BUTTON_LABELS: Record<CheckoutStatus, string> = {
  idle: "Confirm Payment",
  placing_order: "Placing Order...",
  processing_payment: "Processing Payment...",
};

export default function PaymentMethodScreen() {
  const router = useRouter();

  const {
    items,
    address,
    total,
    totalItems,
    method,
    setMethod,
    card,
    isProcessingPayment,
    isPlacingOrder,
    isSubmitting,
    handlePlaceOrder,
    availablePaymentMethods,
    isLoadingPaymentMethods,
  } = usePayment();

  const currentStatus = useMemo<CheckoutStatus>(() => {
    if (isProcessingPayment) return "processing_payment";
    if (isPlacingOrder) return "placing_order";
    return "idle";
  }, [isProcessingPayment, isPlacingOrder]);

  const buttonLabel = BUTTON_LABELS[currentStatus];

  const cardTrailingText = useMemo(() => {
    return card.number
      ? `•••• ${card.number.replace(/\D/g, "").slice(-4)}`
      : "Add Card";
  }, [card.number]);

  const itemLabelText = useMemo(() => {
    return `${totalItems} item${totalItems > 1 ? "s" : ""}`;
  }, [totalItems]);

  // Extract offers/subtitles from dynamic backend API
  const upiOption = availablePaymentMethods?.find((m) => m.type === "upi");
  const cardOption = availablePaymentMethods?.find((m) => m.type === "card");
  const codOption = availablePaymentMethods?.find((m) => m.type === "cod");

  const upiOfferText = upiOption?.offers?.[0]?.discountText;
  const cardOfferText = cardOption?.offers?.[0]?.discountText;

  if (items.length === 0 || !address) return null;

  return (
    <Screen safeArea={["bottom", "top"]}>
      <ScreenHeader title="Payment Methods" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <StepHeader step={2} title="Payment Method" />

        {isLoadingPaymentMethods && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={theme.colors.primary[500]} />
            <Text style={styles.loadingText}>Fetching available payment options...</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>UPI</Text>
        <MethodRow
          icon="phone-portrait-outline"
          label="UPI"
          trailingText={upiOfferText}
          selected={method === "UPI"}
          onPress={() => setMethod("UPI")}
        />

        <Text style={styles.sectionTitle}>Cash on Delivery</Text>
        <MethodRow
          icon="cash-outline"
          label="Cash on Delivery (COD)"
          trailingText={codOption?.isEnabled === false ? "Unavailable" : undefined}
          selected={method === "COD"}
          onPress={() => setMethod("COD")}
        />

        <Text style={styles.sectionTitle}>Credit & Debit Card</Text>
        <MethodRow
          icon="card-outline"
          label={card.number ? "Card" : "Add Card"}
          trailingText={cardTrailingText || cardOfferText}
          selected={method === "Card"}
          onPress={() => setMethod("Card")}
        />

        <View style={styles.backRow}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Ionicons
              name="chevron-back"
              size={20}
              color={theme.colors.text.secondary}
            />
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        </View>

        <View style={styles.spacer} />
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerRow}>
          <Text style={styles.footerLabel}>{itemLabelText}</Text>
          <Text style={styles.footerTotal}>₹{total.toFixed(2)}</Text>
        </View>
        <Button
          title={buttonLabel}
          size="lg"
          loading={isSubmitting}
          disabled={isSubmitting}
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
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    marginBottom: 4,
  },
  loadingText: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  sectionTitle: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[2],
    marginTop: theme.spacing[3],
  },
  backRow: {
    marginTop: theme.spacing[4],
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: theme.spacing[1],
  },
  backText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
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
