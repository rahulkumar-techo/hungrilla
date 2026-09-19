// src/app/(tabs)/cart.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
} from "@gorhom/bottom-sheet";

import { Button } from "@/components/buttons/Button";
import CartItemCard from "@/components/cards/CartItemCard";
import EmptyState from "@/components/feedback/EmptyState";
import Container from "@/components/layout/Container";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";

import { useCart } from "@/store/cart.store";
import { DELIVERY_FEE } from "@/store/order.store";
import { useAddressStore } from "@/store/address.store";
import { useCalculateBillQuery } from "@/features/payment/hooks";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";

import { ScrollView } from "react-native-gesture-handler";

const TAB_BAR_HEIGHT = 64;

export default function Cart() {
  const router = useRouter();
  const { bottom: safeBottom } = useSafeAreaInsets();
  const selectedAddress = useAddressStore((s) => s.selectedAddress);
  const { isTablet, isDesktop } = useDeviceType();

  const billSheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ["50%"], []);

  const items = useCart((s) => s.items) ?? [];
  const updateQuantity = useCart((s) => s.updateQuantity);
  const removeItem = useCart((s) => s.removeItem);

  const { data: calculatedBill } = useCalculateBillQuery({
    items,
    address: selectedAddress,
    restaurantId: items[0]?.restaurantId,
  });

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  const openSummary = useCallback(() => {
    billSheetRef.current?.present();
  }, []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.45}
        pressBehavior="close"
      />
    ),
    []
  );

  const fallbackItemTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemTotal = calculatedBill?.itemTotal ?? fallbackItemTotal;
  const deliveryCharge = calculatedBill?.deliveryCharge ?? (items.length > 0 ? DELIVERY_FEE : 0);
  const taxesAndCharges = (calculatedBill?.taxBreakdown?.totalTax ?? 0) + (calculatedBill?.packagingCharge ?? 0) + (calculatedBill?.platformFee ?? 0);
  const total = calculatedBill?.grandTotal ?? (fallbackItemTotal + deliveryCharge);

  const handleProceed = () => {
    router.push("/payment/orderSummary");
  };

  const isWide = isTablet || isDesktop;

  // Bottom padding so the last cart item and continue button comfortably clear the floating tab bar
  const bottomBarPadding = isWide
    ? TAB_BAR_HEIGHT + Math.max(safeBottom, 12) + 24
    : TAB_BAR_HEIGHT + Math.max(safeBottom, 12) + 14;

  if (!items || items.length === 0) {
    return (
      <Screen>
        <ScreenHeader title="My Cart" />
        <Container style={{ flex: 1 }}>
          <EmptyState
            icon="cart-outline"
            title="Your cart is empty"
            description="Add items from the menu"
          />
        </Container>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="My Cart" />

      {/* Cart Items List */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 24 },
          isWide && styles.listContentTablet,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {items.map((item) => (
          <CartItemCard
            key={item.id}
            image={item.image}
            name={item.name}
            restaurantName={item.restaurantName || "No restaurant name available"}
            restaurantId={item.restaurantId}
            price={item.price}
            quantity={item.quantity}
            onIncrement={() => updateQuantity(item.id, item.quantity + 1)}
            onDecrement={() => updateQuantity(item.id, item.quantity - 1)}
            onRemove={() => removeItem(item.id)}
          />
        ))}
      </ScrollView>

      {/* Bottom action bar — paddingBottom clears the floating tab bar */}
      <View style={[styles.bottom, { paddingBottom: bottomBarPadding }]}>
        <View style={[styles.bottomInner, isWide && styles.bottomInnerTablet]}>
          <Pressable style={styles.billRow} onPress={openSummary}>
            <View style={styles.billLeft}>
              <Ionicons name="receipt-outline" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.billLabel}>Bill Total</Text>
            </View>
            <View style={styles.billRight}>
              <Text style={styles.billValue}>₹{total}</Text>
              <Ionicons name="chevron-up" size={18} color={theme.colors.text.secondary} />
            </View>
          </Pressable>

          <Button
            title={"Continue to order summary"}
            size="lg"
            onPress={handleProceed}
          />
        </View>
      </View>

      <BottomSheetModal
        ref={billSheetRef}
        index={0}
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.sheetIndicator}
      >
        <BottomSheetView style={[styles.sheetContent, isWide && styles.sheetContentTablet]}>
          <Text style={styles.sheetTitle}>Bill Details</Text>

          <View style={styles.totalRow}>
            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Items Selected</Text>
              <Text style={styles.totalValue}>{totalItems}</Text>
            </View>

            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Item Total</Text>
              <Text style={styles.totalValue}>₹{itemTotal.toFixed(2)}</Text>
            </View>

            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Delivery Fee</Text>
              <Text style={[styles.totalValue, deliveryCharge === 0 && styles.freeDelivery]}>
                {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge.toFixed(2)}`}
              </Text>
            </View>

            {taxesAndCharges > 0 && (
              <View style={styles.totalLine}>
                <Text style={styles.totalLabel}>Taxes & Charges</Text>
                <Text style={styles.totalValue}>₹{taxesAndCharges.toFixed(2)}</Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Grand Total</Text>
              <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
            </View>
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: theme.layout.screenPadding,
    paddingVertical: theme.spacing[4],
    gap: 8,
  },
  listContentTablet: {
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
  },
  sheetBackground: {
    backgroundColor: theme.colors.surface.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  sheetIndicator: {
    backgroundColor: theme.colors.border.medium,
  },

  bottom: {
    paddingHorizontal: theme.spacing[4],
    paddingTop: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    backgroundColor: theme.colors.surface.primary,
  },

  bottomInner: {
    width: "100%",
    gap: theme.spacing[2],
  },

  bottomInnerTablet: {
    maxWidth: 640,
    alignSelf: "center",
  },

  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: theme.spacing[1],
  },

  billLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[1],
  },

  billLabel: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

  billRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[1],
  },

  billValue: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  sheetContent: {
    padding: theme.spacing[5],
    paddingBottom: theme.spacing[8],
  },

  sheetContentTablet: {
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },

  sheetTitle: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[3],
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border.light,
    marginVertical: theme.spacing[3],
  },

  totalRow: {
    gap: theme.spacing[2],
  },

  totalLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLabel: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

  totalValue: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  freeDelivery: {
    color: theme.colors.success[500],
  },
});