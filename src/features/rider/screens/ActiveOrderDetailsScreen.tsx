import React, { useCallback, useEffect, useMemo } from "react";

import {
  ActivityIndicator,
  BackHandler,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";


import Screen from "@/components/layout/Screen";
import { theme } from "@/themes";
import { DeliveredOrder, DeliveryOrderItem } from "../api/rider-api.type";
import { driverApi } from "../api/driver.api";
import DeliveryOtpVerification from "../components/DeliveryOtpVerification";
import {
  useUpdateActiveOrderLocation,
  useUpdateRiderOrderStatus,
} from "../hooks/userRider";

/**
 * Format timestamp to 12-hour time (e.g. "10:30 AM")
 */
const formatTime = (isoString?: string | null) => {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

/**
 * Format short order ID
 */
const formatOrderId = (id: string) => {
  if (!id) return "";
  const parts = id.split("-");
  if (parts.length > 1) {
    return `#${parts[parts.length - 1].toUpperCase()}`;
  }
  return `#${id.slice(-6).toUpperCase()}`;
};

export default function ActiveOrderDetailsScreen() {
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + 24;

  const params = useLocalSearchParams<{
    orderId?: string;
    orderData?: string;
  }>();

  // Try parsing initial order payload from route params
  const initialOrder: DeliveredOrder | null = useMemo(() => {
    if (params.orderData) {
      try {
        return JSON.parse(params.orderData) as DeliveredOrder;
      } catch (e) {
        console.warn("Failed to parse orderData param", e);
      }
    }
    return null;
  }, [params.orderData]);

  const orderId = params.orderId || initialOrder?.id || "";

  const queryClient = useQueryClient();

  // Live Query from server
  const {
    data: queryData,
    isLoading: isQueryLoading,
    refetch,
  } = useQuery({
    queryKey: ["activeOrderDetails", orderId],
    queryFn: () => driverApi.getOrderDetails(orderId),
    enabled: !!orderId,
    initialData: initialOrder ? { order: initialOrder } : undefined,
  });

  const order: DeliveredOrder | null = queryData?.order || initialOrder || null;

  // Mutations
  const updateLocationMutation = useUpdateActiveOrderLocation();
  const updateStatusMutation = useUpdateRiderOrderStatus();

  // Callback on successful OTP verification & delivery completion
  const handleDeliverySuccess = useCallback(() => {
    router.replace("/(rider)/(tabs)/done");
  }, []);

  // Handle phone call
  const handleCall = useCallback((phoneNumber: string) => {
    if (!phoneNumber) return;
    Linking.openURL(`tel:${phoneNumber}`).catch((err) =>
      console.log("Error opening dialer:", err)
    );
  }, []);

  // Handle GPS navigation + send location ping
  const handleNavigate = useCallback(() => {
    if (!order) return;
    const lat = order.customerLocation?.lat ?? 23.35533;
    const lng = order.customerLocation?.lng ?? 85.35984;

    updateLocationMutation.mutate({
      orderId: order.id,
      payload: {
        lat: order.partnerCurrentLocation?.lat ?? 23.44244,
        lng: order.partnerCurrentLocation?.lng ?? 85.426369,
        updatedAt: new Date().toISOString(),
      },
    });

    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    Linking.openURL(url).catch((err) => console.log("Error opening maps:", err));
  }, [order, updateLocationMutation]);

  // Derive step index for timeline and action flow:
  // 0: Accepted / At Restaurant -> Next: Mark Out for Delivery
  // 1: Out for Delivery -> Next: Request OTP -> Verify OTP -> Confirm Delivery
  // 2: Delivered (Completed)
  const currentStepIndex = useMemo(() => {
    if (!order?.orderStatus) return 0;
    const s = order.orderStatus.toLowerCase().trim().replace(/[\s-]+/g, "_");
    if (s === "delivered" || s === "completed" || s === "done") return 2;
    if (
      s === "out_for_delivery" ||
      s === "on_the_way" ||
      s === "picked_up" ||
      s === "delivering"
    ) {
      return 1;
    }
    return 0;
  }, [order?.orderStatus]);

  // Timeline steps definition
  const steps = useMemo(() => {
    if (!order) return [];
    return [
      {
        title: "Order Accepted & Prepared",
        time: formatTime(order.preparingStartedAt) || formatTime(order.createdAt) || "10:20 AM",
      },
      {
        title: "Out for Delivery (On the Way)",
        time: formatTime(order.updatedAt) || "",
      },
      {
        title: "Delivered to Customer",
        time: formatTime(order.deliveryVerificationVerifiedAt) || "",
      },
    ];
  }, [order]);

  // Mark order status as out_for_delivery and initiate OTP request
  const handleMarkOutForDelivery = useCallback(async () => {
    if (!order) return;
    try {
      const res = await updateStatusMutation.mutateAsync({
        orderId: order.id,
        status: "out_for_delivery",
      });

      // Immediately update query cache so UI switches to OTP verification without waiting for a manual refresh
      queryClient.setQueryData(["activeOrderDetails", orderId], (old: any) => ({
        ...old,
        order: {
          ...(old?.order || order || {}),
          ...(res?.order || {}),
          orderStatus: "out_for_delivery",
          updatedAt: res?.order?.updatedAt || new Date().toISOString(),
        },
      }));

      // Automatically request OTP to customer once marked out_for_delivery
      try {
        await driverApi.requestOtp(order.id);
      } catch (otpErr) {
        console.log("Initial OTP request notification:", otpErr);
      }

      await refetch();
    } catch (err) {
      console.error("Error marking out for delivery:", err);
    }
  }, [order, updateStatusMutation, queryClient, orderId, refetch]);

  // Dedicated back handler to always return directly to Active Orders tab
  const handleBack = useCallback(() => {
    router.replace("/(rider)/(tabs)/active");
  }, []);

  // Intercept Android hardware back button
  useEffect(() => {
    const onBackPress = () => {
      handleBack();
      return true;
    };

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onBackPress
    );

    return () => subscription.remove();
  }, [handleBack]);

  if (!order && isQueryLoading) {
    return (
      <Screen safeArea={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Loading order details...</Text>
        </View>
      </Screen>
    );
  }

  if (!order) {
    return (
      <Screen safeArea={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={theme.colors.text.tertiary} />
          <Text style={styles.errorTitle}>Order Not Found</Text>
          <TouchableOpacity style={styles.errorBtn} onPress={handleBack}>
            <Text style={styles.errorBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  const isCOD = order.paymentMethod?.toLowerCase() === "cod";
  const riderEarning = order.riderFee ?? order.deliveryCharge ?? 80;

  return (
    <Screen safeArea={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery Details</Text>
        <View style={{ width: 40 }} />
      </View>


      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.container, { paddingBottom: bottomPadding + 60 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        bottomOffset={100}
      >
        {/* ========================================================================= */}
        {/* 1. TOP HERO CARD                                                          */}
        {/* ========================================================================= */}
        <View style={styles.heroCard}>
          <View style={styles.heroLeft}>
            <Text style={styles.orderIdLabel}>ACTIVE ORDER</Text>
            <Text style={styles.orderIdText}>{formatOrderId(order.id)}</Text>

            <View style={styles.foodBadge}>
              <Text style={styles.foodBadgeText}>
                {order.items?.length || 1} Item(s) • {order.items?.[0]?.category || "Food"}
              </Text>
            </View>

            <View style={styles.earningRow}>
              <Text style={styles.earningLabel}>Trip Earning </Text>
              <Text style={styles.earningAmount}>₹{riderEarning}</Text>
              <View style={[styles.paymentBadge, isCOD ? styles.codBadge : styles.onlineBadge]}>
                <Text style={[styles.paymentBadgeText, isCOD ? styles.codBadgeText : styles.onlineBadgeText]}>
                  {isCOD ? "COD" : "ONLINE"}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.foodIllustrationCircle}>
            <Ionicons name="bicycle" size={36} color="#FFFFFF" />
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 2. PICKUP & DROP-OFF CONTACT CARD                                         */}
        {/* ========================================================================= */}
        <View style={styles.contactCard}>
          {/* Pickup Point */}
          <View style={styles.locationItem}>
            <View style={styles.locationLeft}>
              <View style={[styles.locationIconBox, { backgroundColor: "#ECFDF5" }]}>
                <Ionicons name="storefront-outline" size={18} color="#059669" />
              </View>
              <View style={styles.locationTexts}>
                <Text style={styles.locationSub}>Pickup from Restaurant</Text>
                <Text style={styles.locationTitle}>
                  {order.items?.[0]?.restaurantId ? `Restaurant (${order.items[0].restaurantId})` : "The Restaurant"}
                </Text>
                <Text style={styles.locationAddress}>Kitchen Ready & Packed</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Drop Point: Customer */}
          <View style={styles.locationItem}>
            <View style={styles.locationLeft}>
              <View style={[styles.locationIconBox, { backgroundColor: "#EFF6FF" }]}>
                <Ionicons name="location-sharp" size={18} color="#2563EB" />
              </View>
              <View style={styles.locationTexts}>
                <Text style={styles.locationSub}>Deliver to Customer</Text>
                <Text style={styles.locationTitle}>{order.customerName}</Text>
                <Text style={styles.locationAddress}>
                  {order.deliveryAddress} {order.pinCode ? `• ${order.pinCode}` : ""}
                </Text>
              </View>
            </View>

            {order.customerPhone ? (
              <TouchableOpacity
                style={styles.callButton}
                onPress={() => handleCall(order.customerPhone)}
                activeOpacity={0.7}
              >
                <Ionicons name="call" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Navigation Action Button */}
          <TouchableOpacity
            style={styles.navigateBtn}
            onPress={handleNavigate}
            activeOpacity={0.85}
          >
            {updateLocationMutation.isPending ? (
              <ActivityIndicator size="small" color="#111827" />
            ) : (
              <>
                <Ionicons name="navigate" size={18} color="#111827" />
                <Text style={styles.navigateText}>Navigate to Customer</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* ========================================================================= */}
        {/* 3. ORDERED ITEMS SUMMARY CARD                                             */}
        {/* ========================================================================= */}
        <View style={styles.itemsCard}>
          <View style={styles.itemsHeader}>
            <Text style={styles.itemsHeaderTitle}>Order Items</Text>
            <Text style={styles.itemsTotalText}>
              Collect: <Text style={{ color: theme.colors.success[600] }}>₹{order.totalAmount}</Text>
            </Text>
          </View>

          {order.items?.map((item: DeliveryOrderItem, idx: number) => (
            <View key={item.id || idx}>
              <View style={styles.itemRow}>
                <View
                  style={[
                    styles.vegDotBox,
                    { borderColor: item.vegOrNonVeg === "Veg" ? "#16A34A" : "#DC2626" },
                  ]}
                >
                  <View
                    style={[
                      styles.vegDot,
                      { backgroundColor: item.vegOrNonVeg === "Veg" ? "#16A34A" : "#DC2626" },
                    ]}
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

                <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
              </View>

              {idx < (order.items?.length ?? 1) - 1 && <View style={styles.subDivider} />}
            </View>
          ))}
        </View>

        {/* ========================================================================= */}
        {/* 4. DELIVERY PROGRESS TIMELINE                                             */}
        {/* ========================================================================= */}
        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>Delivery Progress</Text>

          <View style={styles.timelineList}>
            {steps.map((step, index) => {
              const isCompleted = index < currentStepIndex;
              const isCurrent = index === currentStepIndex;
              const isLast = index === steps.length - 1;

              return (
                <View key={step.title} style={styles.stepItem}>
                  <View style={styles.stepIndicatorCol}>
                    <View
                      style={[
                        styles.timelineCircle,
                        isCompleted && styles.circleCompleted,
                        isCurrent && styles.circleCurrent,
                        !isCompleted && !isCurrent && styles.circlePending,
                      ]}
                    >
                      {isCompleted ? (
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      ) : isCurrent ? (
                        <View style={styles.innerDot} />
                      ) : null}
                    </View>

                    {!isLast && (
                      <View
                        style={[
                          styles.timelineLine,
                          isCompleted && styles.lineCompleted,
                        ]}
                      />
                    )}
                  </View>

                  <View style={styles.stepTextRow}>
                    <Text
                      style={[
                        styles.stepName,
                        isCurrent && styles.stepNameCurrent,
                        isCompleted && styles.stepNameCompleted,
                      ]}
                    >
                      {step.title}
                    </Text>
                    {step.time ? <Text style={styles.stepTime}>{step.time}</Text> : null}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 5. DELIVERY ACTION / OTP HANDOVER VERIFICATION                            */}
        {/* ========================================================================= */}
        <View style={styles.actionContainer}>
          {currentStepIndex >= 1 ? (
            <DeliveryOtpVerification
              order={order}
              onDeliverySuccess={handleDeliverySuccess}
            />
          ) : (
            <TouchableOpacity
              style={[
                styles.markOutForDeliveryBtn,
                updateStatusMutation.isPending && styles.btnDisabled,
              ]}
              onPress={handleMarkOutForDelivery}
              disabled={updateStatusMutation.isPending}
              activeOpacity={0.85}
            >
              {updateStatusMutation.isPending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="bicycle" size={20} color="#FFFFFF" />
                  <Text style={styles.markOutForDeliveryBtnText}>
                    Mark as Out for Delivery
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
        </KeyboardAwareScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  errorTitle: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 12,
  },
  errorBtn: {
    marginTop: 16,
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  errorBtnText: {
    color: "#FFFFFF",
    fontFamily: theme.typography.family.bold,
  },
  heroCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#10B981",
    borderRadius: 20,
    padding: 20,
    ...theme.shadow.sm,
  },
  heroLeft: {
    flex: 1,
  },
  orderIdLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#D1FAE5",
    letterSpacing: 0.6,
  },
  orderIdText: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    marginTop: 2,
  },
  foodBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  foodBadgeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#FFFFFF",
  },
  earningRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 6,
  },
  earningLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#D1FAE5",
  },
  earningAmount: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  paymentBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  codBadge: {
    backgroundColor: "#FEF3C7",
  },
  onlineBadge: {
    backgroundColor: "#E0F2FE",
  },
  paymentBadgeText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
  },
  codBadgeText: {
    color: "#D97706",
  },
  onlineBadgeText: {
    color: "#0284C7",
  },
  foodIllustrationCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  contactCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
  locationItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  locationLeft: {
    flexDirection: "row",
    gap: 12,
    flex: 1,
  },
  locationIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  locationTexts: {
    flex: 1,
  },
  locationSub: {
    fontSize: 11,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
  },
  locationTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 1,
  },
  locationAddress: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
    lineHeight: 16,
  },
  callButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    ...theme.shadow.sm,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
    marginVertical: 12,
  },
  navigateBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    height: 46,
    borderRadius: 12,
    marginTop: 14,
  },
  navigateText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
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
  timelineCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
  timelineTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginBottom: 14,
  },
  timelineList: {
    gap: 0,
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  stepIndicatorCol: {
    alignItems: "center",
    width: 24,
  },
  timelineCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  circleCompleted: {
    backgroundColor: "#10B981",
  },
  circleCurrent: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#10B981",
  },
  innerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
  },
  circlePending: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#E5E7EB",
  },
  timelineLine: {
    width: 2,
    height: 30,
    backgroundColor: "#E5E7EB",
    marginVertical: 2,
  },
  lineCompleted: {
    backgroundColor: "#10B981",
  },
  stepTextRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginLeft: 12,
    paddingTop: 1,
  },
  stepName: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: "#9CA3AF",
  },
  stepNameCurrent: {
    fontFamily: theme.typography.family.bold,
    color: "#10B981",
  },
  stepNameCompleted: {
    fontFamily: theme.typography.family.medium,
    color: "#111827",
  },
  stepTime: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
  },
  actionContainer: {
    marginTop: 8,
  },
  markOutForDeliveryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#10B981",
    height: 52,
    borderRadius: 14,
    gap: 10,
    ...theme.shadow.sm,
  },
  markOutForDeliveryBtnText: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  btnDisabled: {
    opacity: 0.6,
  },
});
