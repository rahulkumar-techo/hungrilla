import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";

import {
  colors,
  spacing,
  radius,
  typography,
  button,
  theme,
} from "@/themes";
import type { UserOrderQueryOrder } from "../order.types";
import { formatExactTime } from "../hooks";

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

const formatCurrency = (amount: number) => `₹${amount.toFixed(2)}`;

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
  const sheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ["82%"], []);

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

        {/* 3. Delivery Partner Card */}
        {order.deliveryPartnerName && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>Delivery Partner</Text>
            <View style={styles.partnerRow}>
              <View style={styles.partnerAvatar}>
                <Ionicons
                  name="bicycle"
                  size={22}
                  color={colors.primary[500]}
                />
              </View>
              <View style={styles.partnerInfo}>
                <Text style={styles.partnerName}>
                  {order.deliveryPartnerName}
                </Text>
                <Text style={styles.partnerRole}>
                  {order.deliveryPartnerId ? `ID: ${order.deliveryPartnerId}` : "Assigned Rider"}
                </Text>
              </View>
              {order.deliveryPartnerPhone && (
                <Pressable
                  style={styles.callBtn}
                  onPress={() => handleCall(order.deliveryPartnerPhone)}
                  hitSlop={8}
                >
                  <Ionicons name="call" size={18} color="#FFFFFF" />
                </Pressable>
              )}
            </View>
          </View>
        )}

        {/* 4. Delivery Address & Customer Card */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>Delivery Information</Text>

          <View style={styles.infoRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color={colors.primary[500]}
            />
            <Text style={styles.infoText}>
              {order.deliveryAddress}
              {order.pinCode ? ` - ${order.pinCode}` : ""}
            </Text>
          </View>

          {order.customerName && (
            <View style={styles.infoRow}>
              <Ionicons
                name="person-outline"
                size={18}
                color={colors.text.secondary}
              />
              <Text style={styles.infoText}>
                {order.customerName}
                {order.customerPhone ? ` · ${order.customerPhone}` : ""}
              </Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Ionicons
              name={
                order.paymentMethod === "cod"
                  ? "cash-outline"
                  : "card-outline"
              }
              size={18}
              color={colors.text.secondary}
            />
            <Text style={styles.infoText}>
              {order.paymentMethod === "cod"
                ? "Cash on Delivery"
                : "Online Payment"}
              {order.paymentStatus === "paid" ? " · Paid" : ""}
            </Text>
          </View>
        </View>

        {/* 5. Ordered Items & Bill Summary */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>Order Summary</Text>

          <View style={styles.itemsList}>
            {order.items?.map((item) => (
              <View style={styles.itemRow} key={item.id}>
                <Text style={styles.itemName}>
                  {item.quantity} × {item.name}
                </Text>
                <Text style={styles.itemPrice}>
                  {formatCurrency(item.price * item.quantity)}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>
              {formatCurrency(order.subtotal || 0)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>
              {formatCurrency(order.deliveryCharge || 0)}
            </Text>
          </View>

          <View style={[styles.summaryRow, styles.summaryTotalRow]}>
            <Text style={styles.summaryTotalLabel}>Total Amount</Text>
            <Text style={styles.summaryTotalValue}>
              {formatCurrency(order.totalAmount || 0)}
            </Text>
          </View>
        </View>

        {/* 6. Action Button (Track Live Location) */}
        {!cancelled && outForDelivery && (
          <Pressable
            style={({ pressed }) => [
              styles.trackButton,
              pressed && styles.trackButtonPressed,
            ]}
            onPress={() => {
              dismiss();
              onTrackOrder?.(order.id);
            }}
          >
            <Ionicons
              name="map-outline"
              size={20}
              color={colors.text.inverse}
            />
            <Text style={styles.trackButtonText}>Track Live Location</Text>
          </Pressable>
        )}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
});

export default OrderDetailBottomSheet;

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: theme.colors.background.primary,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  sheetIndicator: {
    width: 48,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#D1D5DB",
  },
  sheetScrollContent: {
    paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[8],
    gap: theme.spacing[3],
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: theme.spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  sheetHeaderLeft: {
    flex: 1,
    gap: 2,
  },
  sheetOrderNumber: {
    fontSize: typography.size.xs,
    fontFamily: typography.family.bold,
    color: colors.primary[500],
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  sheetTitle: {
    fontSize: typography.size.lg,
    fontFamily: typography.family.bold,
    color: colors.text.primary,
  },
  sheetPlacedAt: {
    fontSize: typography.size.xs,
    fontFamily: typography.family.regular,
    color: colors.text.secondary,
  },
  sheetCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface.secondary,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing[2],
  },

  // Sections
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

  // ETA Card
  etaCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface.primary,
    borderRadius: radius.md,
    padding: spacing[3],
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing[3],
  },
  etaIconBox: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    backgroundColor: colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
  },
  etaContent: {
    flex: 1,
  },
  etaHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  etaTitle: {
    fontSize: typography.size.xs,
    fontFamily: typography.family.semiBold,
    color: colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  etaExtensionBadge: {
    backgroundColor: colors.warning[50],
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  etaExtensionText: {
    fontSize: 10,
    fontFamily: typography.family.bold,
    color: colors.warning[500],
  },
  etaTime: {
    fontSize: typography.size.base,
    fontFamily: typography.family.bold,
    color: colors.text.primary,
    marginTop: 2,
  },

  // OTP Card
  otpCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F5F3FF",
    borderRadius: radius.md,
    padding: spacing[3],
    borderWidth: 1,
    borderColor: "#DDD6FE",
    gap: spacing[2],
  },
  otpLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    flex: 1,
  },
  otpIconBox: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    backgroundColor: "#EDE9FE",
    justifyContent: "center",
    alignItems: "center",
  },
  otpTextContainer: {
    flex: 1,
  },
  otpLabel: {
    fontSize: typography.size.xs,
    fontFamily: typography.family.bold,
    color: "#5B21B6",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  otpHint: {
    fontSize: 11,
    fontFamily: typography.family.regular,
    color: "#6D28D9",
    marginTop: 1,
  },
  otpBadge: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#7C3AED",
  },
  otpValue: {
    fontSize: 18,
    fontFamily: typography.family.bold,
    color: "#7C3AED",
    letterSpacing: 2,
  },

  // Partner Row
  partnerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  partnerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: typography.size.sm,
    fontFamily: typography.family.bold,
    color: colors.text.primary,
  },
  partnerRole: {
    fontSize: typography.size.xs,
    fontFamily: typography.family.regular,
    color: colors.text.secondary,
    marginTop: 1,
  },
  callBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.success[500],
    justifyContent: "center",
    alignItems: "center",
  },

  // Info Rows
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[2],
  },
  infoText: {
    flex: 1,
    fontSize: typography.size.sm,
    fontFamily: typography.family.regular,
    color: colors.text.secondary,
    lineHeight: 20,
  },

  // Items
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

  // Track Button
  trackButton: {
    flexDirection: "row",
    height: button.height.md,
    borderRadius: button.radius,
    backgroundColor: colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: spacing[2],
  },
  trackButtonPressed: {
    backgroundColor: colors.primary[600],
  },
  trackButtonText: {
    fontSize: typography.size.md,
    fontFamily: typography.family.semiBold,
    color: colors.text.inverse,
  },
});
