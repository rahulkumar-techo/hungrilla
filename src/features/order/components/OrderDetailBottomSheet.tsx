import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { Alert, Linking, Pressable, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { useRouter } from "expo-router";

import { colors, theme } from "@/themes";
import type { UserOrderQueryOrder } from "../order.types";
import { formatExactTime } from "../hooks";
import { useCancelOrder, useReorder } from "../hooks/useOrderLifecycle";
import { useCart } from "@/store/cart.store";
import { styles } from "./OrderDetailBottomSheet.styles";
import { OrderDetailSummary } from "./OrderDetailSummary";
import { OrderDetailDeliveryInfo } from "./OrderDetailDeliveryInfo";

export interface OrderDetailBottomSheetRef {
  present: () => void;
  dismiss: () => void;
}

export interface OrderDetailBottomSheetProps {
  order: UserOrderQueryOrder;
  title: string;
  placedAt: string;
  cancelled?: boolean;
  outForDelivery?: boolean;
  verificationOtp?: string | null;
  estimatedReadyAt?: string | null;
  onTrackOrder?: (orderId: string) => void;
  onClose?: () => void;
}

export const OrderDetailBottomSheet = forwardRef<
  OrderDetailBottomSheetRef,
  OrderDetailBottomSheetProps
>(function OrderDetailBottomSheet(
  {
    order,
    title,
    placedAt,
    cancelled = false,
    outForDelivery = false,
    verificationOtp,
    estimatedReadyAt,
    onTrackOrder,
    onClose,
  },
  ref
) {
  const router = useRouter();
  const sheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ["82%"], []);

  const { mutate: cancelOrder, isPending: isCancelling } = useCancelOrder();
  const { mutate: reorder, isPending: isReordering } = useReorder();
  const addItem = useCart((s) => s.addItem);
  const clearCart = useCart((s) => s.clearCart);

  const present = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const dismiss = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  useImperativeHandle(ref, () => ({ present, dismiss }), [present, dismiss]);

  const handleCall = useCallback((phone?: string | null) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`).catch((err) =>
      console.log("Error opening dialer:", err)
    );
  }, []);

  const handleCancelOrder = useCallback(() => {
    Alert.alert(
      "Cancel Order",
      "Are you sure you want to cancel this order? An automated refund will be initiated for prepaid orders.",
      [
        { text: "Keep Order", style: "cancel" },
        {
          text: isCancelling ? "Cancelling..." : "Yes, Cancel",
          style: "destructive",
          onPress: () => {
            cancelOrder(
              {
                orderId: order.id,
                data: { reason: "Customer requested cancellation from active order details." },
              },
              {
                onSuccess: () => {
                  Alert.alert("Order Cancelled", "Your order has been cancelled successfully.");
                  dismiss();
                },
                onError: (err: any) => {
                  Alert.alert("Cannot Cancel", err?.message || "Order cannot be cancelled at this stage.");
                },
              }
            );
          },
        },
      ]
    );
  }, [cancelOrder, isCancelling, order.id, dismiss]);

  const handleReorder = useCallback(() => {
    reorder(order.id, {
      onSuccess: (res) => {
        clearCart();
        const restaurantId = order.restaurantId ?? order.id;
        const items = res?.data?.availableItems || order.items || [];
        items.forEach((item: any) => {
          addItem({
            id: String(item.id || item.menuId),
            name: item.name,
            price: item.price,
            restaurantId,
            restaurantName: order.restaurantId ?? "Restaurant",
          });
        });
        dismiss();
        router.push("/(tabs)/cart" as any);
      },
      onError: () => {
        clearCart();
        order.items?.forEach((item) => {
          addItem({
            id: String(item.id),
            name: item.name,
            price: item.price,
            restaurantId: order.restaurantId ?? order.id,
            restaurantName: order.restaurantId ?? "Restaurant",
          });
        });
        dismiss();
        router.push("/(tabs)/cart" as any);
      },
    });
  }, [reorder, order, clearCart, addItem, dismiss, router]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.45}
        pressBehavior="close"
      />
    ),
    []
  );

  const isCancellable = useMemo(() => {
    const s = order.orderStatus?.toLowerCase() || "";
    return !cancelled && ["placed", "pending", "confirmed"].includes(s);
  }, [cancelled, order.orderStatus]);

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.sheetBackground}
      handleIndicatorStyle={styles.sheetIndicator}
      onDismiss={onClose}
    >
      <BottomSheetScrollView
        contentContainerStyle={styles.sheetScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Sheet Header */}
        <View style={styles.sheetHeader}>
          <View style={styles.sheetHeaderLeft}>
            <Text style={styles.sheetOrderNumber}>Order #{order.id}</Text>
            <Text style={styles.sheetTitle}>{title}</Text>
            <Text style={styles.sheetPlacedAt}>{placedAt || "Just now"}</Text>
          </View>
          <Pressable
            style={styles.sheetCloseBtn}
            onPress={dismiss}
            hitSlop={8}
          >
            <Ionicons name="close" size={20} color={colors.text.secondary} />
          </Pressable>
        </View>

        {/* 1. Estimated Ready Time Card */}
        {!cancelled && estimatedReadyAt && (
          <View style={styles.etaCard}>
            <View style={styles.etaIconBox}>
              <Ionicons
                name="timer-outline"
                size={22}
                color={colors.primary[500]}
              />
            </View>
            <View style={styles.etaContent}>
              <View style={styles.etaHeaderRow}>
                <Text style={styles.etaTitle}>Estimated Ready By</Text>
                {typeof order.etaExtensionsCount === "number" &&
                order.etaExtensionsCount > 0 ? (
                  <View style={styles.etaExtensionBadge}>
                    <Text style={styles.etaExtensionText}>
                      +{order.etaExtensionsCount} Extended
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.etaTime}>
                {formatExactTime(estimatedReadyAt)}
              </Text>
            </View>
          </View>
        )}

        {/* 2. Doorstep Verification OTP Card */}
        {!cancelled && verificationOtp && (
          <View style={styles.otpCard}>
            <View style={styles.otpLeft}>
              <View style={styles.otpIconBox}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={20}
                  color="#7C3AED"
                />
              </View>
              <View style={styles.otpTextContainer}>
                <Text style={styles.otpLabel}>Delivery Verification Code</Text>
                <Text style={styles.otpHint}>
                  Share this code with rider upon arrival
                </Text>
              </View>
            </View>
            <View style={styles.otpBadge}>
              <Text style={styles.otpValue}>{verificationOtp}</Text>
            </View>
          </View>
        )}

        {/* 3. Delivery Info & Partner */}
        <OrderDetailDeliveryInfo order={order} onCallPartner={handleCall} />

        {/* 4. Ordered Items & Bill Summary */}
        <OrderDetailSummary order={order} />

        {/* 5. Action Buttons Group */}
        <View style={styles.actionButtonsGroup}>
          {!cancelled && (
            <Pressable
              style={({ pressed }) => [
                styles.trackButton,
                pressed && styles.trackButtonPressed,
              ]}
              onPress={() => {
                dismiss();
                if (onTrackOrder) {
                  onTrackOrder(order.id);
                } else {
                  router.push(`/orders/trackOrder?orderId=${order.id}` as any);
                }
              }}
            >
              <Ionicons
                name="map-outline"
                size={20}
                color={colors.text.inverse}
              />
              <Text style={styles.trackButtonText}>Track Live Order</Text>
            </Pressable>
          )}

          {isCancellable && (
            <Pressable
              style={styles.cancelButton}
              onPress={handleCancelOrder}
              disabled={isCancelling}
            >
              <Ionicons name="close-circle-outline" size={18} color="#DC2626" />
              <Text style={styles.cancelButtonText}>
                {isCancelling ? "Cancelling..." : "Cancel Order"}
              </Text>
            </Pressable>
          )}
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
});

export default OrderDetailBottomSheet;
