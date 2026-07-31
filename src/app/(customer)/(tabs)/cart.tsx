// src/app/(tabs)/cart.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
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
import AddressModal from "@/components/ui/AddressModal";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { formatAddress, useAddressSelection } from "@/features/address";
import { useUserAddresses } from "@/features/customer/hooks/useUserQuery";
import { useCart } from "@/store/cart.store";
import { DELIVERY_FEE } from "@/store/order.store";
import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";

import { ScrollView } from "react-native-gesture-handler";

const TAB_BAR_HEIGHT = 64;

export default function Cart() {
  const router = useRouter();
  const { bottom: safeBottom } = useSafeAreaInsets();

  const billSheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ["45%"], []);

  const items = useCart((s) => s.items) ?? [];
  const updateQuantity = useCart((s) => s.updateQuantity);
  const removeItem = useCart((s) => s.removeItem);

  const profile = useUserStore((s) => s.user);
  const { data: addresses } = useUserAddresses(profile?.id as string);
  const { selectedAddress } = useAddressSelection();

  const [showAddressModal, setShowAddressModal] = useState(false);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  const openSummary = useCallback(() => {
    billSheetRef.current?.present();
  }, []);

  // const closeSummary = useCallback(() => {
  //   billSheetRef.current?.dismiss();
  // }, []);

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

  const itemTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const total = itemTotal + DELIVERY_FEE;

  const handleProceed = () => {
    if (!selectedAddress) {
      setShowAddressModal(true);
      return;
    }
    router.push("/payment/orderSummary");
  };

  // Bottom padding so the last cart item scrolls above the bottom action bar + tab bar
  const bottomBarPadding = Math.max(safeBottom, 8) + TAB_BAR_HEIGHT;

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

      {/* FlatList scrolls reliably inside flex:1 containers */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: theme.layout.screenPadding,
          paddingVertical: theme.spacing[4],
          gap: 4,
        }}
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
        {selectedAddress ? (
          <Pressable style={styles.addressRow} onPress={() => setShowAddressModal(true)}>
            <View style={styles.addressCheck}>
              <Ionicons name="checkmark" size={16} color={theme.colors.white} />
            </View>
            <View style={styles.addressContent}>
              <Text style={styles.addressTitle}>
                Deliver to · {selectedAddress.label}
              </Text>
              <Text style={styles.addressLine} numberOfLines={1}>
                {formatAddress(selectedAddress)}
              </Text>
            </View>
            <Text style={styles.changeText}>Change</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.addressPrompt} onPress={() => setShowAddressModal(true)}>
            <Ionicons name="location-outline" size={20} color={theme.colors.primary[500]} />
            <Text style={styles.addressPromptText}>Add a delivery address</Text>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.text.tertiary} />
          </Pressable>
        )}

        <Pressable style={styles.billRow} onPress={openSummary}>
          <Text style={styles.billLabel}>Bill Total</Text>
          <View style={styles.billRight}>
            <Text style={styles.billValue}>₹{total}</Text>
            <Ionicons name="chevron-up" size={18} color={theme.colors.text.secondary} />
          </View>
        </Pressable>

        <Button
          title={selectedAddress ? "Proceed to Payment" : "Proceed to Checkout"}
          size="lg"
          onPress={handleProceed}
        />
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
        <BottomSheetView style={styles.sheetContent}>
          <Text style={styles.sheetTitle}>Bill Details</Text>

          <View style={styles.totalRow}>
            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Items Selected</Text>
              <Text style={styles.totalValue}>{totalItems}</Text>
            </View>

            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Item Total</Text>
              <Text style={styles.totalValue}>₹{itemTotal}</Text>
            </View>

            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Delivery Fee</Text>
              <Text style={[styles.totalValue, styles.freeDelivery]}>
                ₹{DELIVERY_FEE}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Grand Total</Text>
              <Text style={styles.totalValue}>₹{total}</Text>
            </View>
          </View>
        </BottomSheetView>
      </BottomSheetModal>

      <AddressModal
        visible={showAddressModal}
        hasSavedAddresses={(addresses?.addresses?.length ?? 0) > 0}
        onClose={() => setShowAddressModal(false)}
        onAddAddress={() => {
          setShowAddressModal(false);
          router.push("/addresses/newAddress");
        }}
        onChooseAddress={() => {
          setShowAddressModal(false);
          router.push("/addresses?select=true");
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: theme.spacing[4],
    paddingHorizontal: theme.layout.screenPadding,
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
    paddingHorizontal: theme.spacing[5],
    paddingTop: theme.spacing[4],
    gap: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    backgroundColor: theme.colors.surface.primary,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.radius.lg,
    padding: theme.spacing[3],
  },
  addressCheck: {
    width: 28,
    height: 28,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.success[500],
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
  changeText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.primary[500],
  },
  addressPrompt: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: theme.colors.border.medium,
    borderRadius: theme.radius.lg,
    padding: theme.spacing[3],
  },
  addressPromptText: {
    flex: 1,
    marginLeft: theme.spacing[2],
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: theme.spacing[2],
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