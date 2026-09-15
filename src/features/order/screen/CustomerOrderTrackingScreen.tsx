import Ionicons from "@react-native-vector-icons/ionicons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { ROUTES } from "@/constant/routes";
import { useReviewModalStore } from "@/features/review";
import { colors, theme } from "@/themes";
import { SocketOrderPayload } from "@/utils/socketEvents";
import { orderApi } from "../api/order.api";
import {
  useCancelOrder,
  useLiveStatusUpdate,
  useOrderDetail,
  useReorder,
  useUpdateDeliveryInstructions,
} from "../hooks";

// Step definition for the customer order progress tracker
interface TrackingStep {
  key: string;
  title: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
}

const TRACKING_STEPS: TrackingStep[] = [
  {
    key: "placed",
    title: "Order Placed",
    subtitle: "Your order has been sent to the kitchen",
    icon: "receipt-outline",
  },
  {
    key: "preparing",
    title: "Preparing Your Food",
    subtitle: "The chef is cooking your delicious meal",
    icon: "restaurant-outline",
  },
  {
    key: "ready",
    title: "Food Packed & Ready",
    subtitle: "Waiting for delivery partner pickup",
    icon: "cube-outline",
  },
  {
    key: "out_for_delivery",
    title: "Out for Delivery",
    subtitle: "Delivery partner is on the way to you",
    icon: "bicycle-outline",
  },
  {
    key: "delivered",
    title: "Order Delivered",
    subtitle: "Enjoy your meal! Please rate your experience",
    icon: "checkmark-done-circle-outline",
  },
];

/**
 * Normalizes backend order status string to match stepper step indices
 */
const getStatusStepIndex = (status?: string | null): number => {
  if (!status) return 0;
  const s = status.toLowerCase().trim().replace(/[\s-]+/g, "_");
  if (s === "delivered" || s === "completed" || s === "done") return 4;
  if (
    s === "out_for_delivery" ||
    s === "on_the_way" ||
    s === "picked_up" ||
    s === "delivering"
  ) {
    return 3;
  }
  if (s === "ready" || s === "ready_for_pickup") return 2;
  if (s === "preparing" || s === "cooking" || s === "accepted") return 1;
  return 0; // "placed", "pending", "confirmed"
};

/**
 * CustomerOrderTrackingScreen
 *
 * Real-time Order Tracking Screen for Customers.
 * Subscribes to live `order:updated` and `notification:new` events via Socket.IO:
 * - Real-time animated status stepper (Placed -> Preparing -> Ready -> Out for Delivery -> Delivered)
 * - Live delivery partner info card with dialer trigger
 * - Secure Doorstep Handover OTP display when rider arrives
 * - Ordered food items breakdown and payment summary
 */
export default function CustomerOrderTrackingScreen() {
  const { top: safeTop, bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + 24;

  const params = useLocalSearchParams<{
    orderId?: string;
    orderData?: string;
  }>();

  // 1. REST Query fallback
  const rawOrderId = params.orderId || "";
  const { data: queryRes, isLoading: isQueryLoading, refetch } = useOrderDetail(rawOrderId);
  const serverOrder = queryRes?.data as any;

  // 2. Live Socket Integration via useLiveStatusUpdate
  const {
    order,
    orderId,
    currentStep,
    isCancelled,
    effectiveOtp,
    isConnected,
    toastMessage,
    clearToast,
  } = useLiveStatusUpdate<SocketOrderPayload>({
    orderId: rawOrderId || serverOrder?.id,
    initialOrder: serverOrder,
    orderDataString: params.orderData,
  });

  const openReviewModal = useReviewModalStore((s) => s.openReviewModal);
  const hasBeenPrompted = useReviewModalStore((s) => s.hasBeenPrompted);

  const isDelivered =
    currentStep === 4 ||
    order?.orderStatus?.toLowerCase() === "delivered" ||
    order?.orderStatus?.toLowerCase() === "completed";

  // Trigger Global Review Modal automatically once order transitions to DELIVERED
  useEffect(() => {
    const activeId = String(orderId || order?.id || rawOrderId);
    if (isDelivered && activeId && !hasBeenPrompted(activeId)) {
      openReviewModal({
        orderId: activeId,
        restaurantId: String(order?.restaurantId || (order as any)?.restaurant_id || ""),
        restaurantName: String((order as any)?.restaurantName || "Restaurant"),
        orderStatus: order?.orderStatus || "DELIVERED",
      });
    }
  }, [
    isDelivered,
    orderId,
    order?.id,
    order?.restaurantId,
    rawOrderId,
    hasBeenPrompted,
    openReviewModal,
  ]);

  const { mutate: cancelOrder, isPending: isCancelling } = useCancelOrder();
  const { mutate: reorder, isPending: isReordering } = useReorder();
  const { mutate: updateInstructions, isPending: isUpdatingInstructions } =
    useUpdateDeliveryInstructions();

  const handleCall = useCallback((phone?: string) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`).catch((err) =>
      console.log("Error opening dialer:", err)
    );
  }, []);

  const handleCancelOrder = useCallback(() => {
    const activeId = orderId || rawOrderId;
    if (!activeId) return;

    Alert.alert(
      "Cancel Order",
      "Are you sure you want to cancel this order? An automated refund will be processed to your original payment method.",
      [
        { text: "No, keep order", style: "cancel" },
        {
          text: "Yes, Cancel Order",
          style: "destructive",
          onPress: () => {
            cancelOrder(
              {
                orderId: activeId,
                data: { reason: "Cancelled by customer" },
              },
              {
                onSuccess: (res) => {
                  Alert.alert(
                    "Order Cancelled",
                    res.data?.message || "Order has been cancelled successfully."
                  );
                  refetch();
                },
                onError: (err) => {
                  Alert.alert("Cancellation Failed", err.message || "Unable to cancel order.");
                },
              }
            );
          },
        },
      ]
    );
  }, [orderId, rawOrderId, cancelOrder, refetch]);

  const handleReorder = useCallback(() => {
    const activeId = orderId || rawOrderId;
    if (!activeId) return;

    reorder(activeId, {
      onSuccess: (res) => {
        if (res.data?.canReorderDirectly) {
          Alert.alert(
            "Reorder Initiated",
            "Items from this order have been verified and added to your checkout session!",
            [{ text: "Go to Cart", onPress: () => router.push("/(tabs)/cart" as any) }]
          );
        } else {
          Alert.alert(
            "Reorder Notice",
            "Some items from your previous order are currently unavailable."
          );
        }
      },
      onError: (err) => {
        Alert.alert("Reorder Failed", err.message || "Unable to reorder items.");
      },
    });
  }, [orderId, rawOrderId, reorder]);

  const handleViewInvoice = useCallback(async () => {
    const activeId = orderId || rawOrderId;
    if (!activeId) return;

    try {
      const res = await orderApi.getOrderInvoice(activeId);
      const invoice = res.data;
      if (invoice) {
        Alert.alert(
          `Tax Invoice #${invoice.invoiceNumber}`,
          `Restaurant: ${invoice.restaurant?.name || "Restaurant"}\nGSTIN: ${invoice.restaurant?.gstin || "N/A"}\nTotal: ₹${invoice.grandTotal.toFixed(2)}\nCGST: ₹${invoice.taxSummary?.cgst || 0} | SGST: ₹${invoice.taxSummary?.sgst || 0}`,
          [{ text: "OK" }]
        );
      }
    } catch (err: any) {
      Alert.alert("Invoice", err?.message || "Could not fetch tax invoice.");
    }
  }, [orderId, rawOrderId]);

  const handleAddInstructions = useCallback(() => {
    const activeId = orderId || rawOrderId;
    if (!activeId) return;

    Alert.prompt
      ? Alert.prompt(
        "Delivery Instructions",
        "Add gate code, contactless delivery note, or landmark instructions:",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Save",
            onPress: (text?: string) => {
              if (!text?.trim()) return;
              updateInstructions({
                orderId: activeId,
                data: { deliveryInstructions: text.trim() },
              });
            },
          },
        ],
        "plain-text"
      )
      : updateInstructions({
        orderId: activeId,
        data: {
          deliveryInstructions: "Please leave at door and avoid ringing bell",
          contactless: true,
        },
      });
  }, [orderId, rawOrderId, updateInstructions]);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(ROUTES.PROFILE.ORDERS);
    }
  }, []);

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
          <Text style={styles.headerTitle}>Track Order</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
          <Text style={styles.loadingText}>Fetching order details...</Text>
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
          <Text style={styles.headerTitle}>Track Order</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
          <Text style={styles.errorTitle}>Order Not Found</Text>
          <TouchableOpacity
            style={styles.homeBtn}
            onPress={() => router.replace(ROUTES.TABS.HOME)}
          >
            <Text style={styles.homeBtnText}>Go to Home</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  const formattedOrderId = `#${order.id.slice(-6).toUpperCase()}`;

  return (
    <Screen safeArea={["top"]}>
      {/* Floating In-App Socket Notification Toast */}
      {toastMessage && (
        <View style={[styles.toastWrapper, { top: Math.max(safeTop, 8) + 4 }]}>
          <View style={styles.toastCard}>
            <Ionicons name="notifications" size={18} color="#10B981" />
            <Text style={styles.toastText} numberOfLines={2}>
              {toastMessage}
            </Text>
            <TouchableOpacity
              onPress={clearToast}
              style={styles.toastCloseBtn}
            >
              <Ionicons name="close" size={16} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Screen Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Order Tracking</Text>
          <Text style={styles.headerSubtitle}>{formattedOrderId}</Text>
        </View>
        <View style={styles.liveBadge}>
          <View
            style={[
              styles.liveDot,
              { backgroundColor: isConnected ? "#10B981" : "#F59E0B" },
            ]}
          />
          <Text style={styles.liveText}>{isConnected ? "LIVE" : "SYNCING"}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: bottomPadding + 30 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isQueryLoading}
            onRefresh={refetch}
            colors={[colors.primary[500]]}
            tintColor={colors.primary[500]}
          />
        }
      >
        {/* 0. Order Delivered & Rate / Review Card (STRICTLY SHOWN ONLY AFTER DELIVERED) */}
        {isDelivered && (
          <View style={styles.deliveredRatingCard}>
            <View style={styles.deliveredHeaderRow}>
              <View style={styles.deliveredBadgeIcon}>
                <Ionicons name="checkmark-circle" size={32} color="#10B981" />
              </View>
              <View style={styles.deliveredHeaderTextWrap}>
                <Text style={styles.deliveredTitle}>Order Delivered 🎉</Text>
                <Text style={styles.deliveredSubtitle}>
                  Your order has been delivered. How was your experience?
                </Text>
              </View>
            </View>

            {/* Interactive Star Rating Selector triggering Global Review Modal */}
            <View style={styles.quickStarsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  hitSlop={8}
                  onPress={() =>
                    openReviewModal({
                      orderId: String(orderId || order?.id || rawOrderId),
                      restaurantId: String(order?.restaurantId || (order as any)?.restaurant_id || ""),
                      restaurantName: String((order as any)?.restaurantName || "Restaurant"),
                    })
                  }
                  style={styles.quickStarBtn}
                >
                  <Ionicons
                    name="star"
                    size={30}
                    color={theme.colors.warning[500]}
                  />
                </Pressable>
              ))}
            </View>

            {/* Primary Action Button */}
            <Pressable
              style={styles.rateReviewCtaBtn}
              onPress={() =>
                openReviewModal({
                  orderId: String(orderId || order?.id || rawOrderId),
                  restaurantId: String(order?.restaurantId || (order as any)?.restaurant_id || ""),
                  restaurantName: String((order as any)?.restaurantName || "Restaurant"),
                })
              }
            >
              <Ionicons name="create-outline" size={18} color="#FFFFFF" />
              <Text style={styles.rateReviewCtaText}>Rate &amp; Review</Text>
            </Pressable>
          </View>
        )}

        {/* 1. Secure Doorstep OTP Handover Card */}
        {effectiveOtp && currentStep >= 2 && !isDelivered && (
          <View style={styles.otpCard}>
            <View style={styles.otpHeaderRow}>
              <Ionicons name="key" size={20} color="#EA580C" />
              <Text style={styles.otpCardTitle}>Doorstep Delivery OTP</Text>
            </View>
            <Text style={styles.otpCardSubtitle}>
              Please share this code with your delivery partner upon arrival:
            </Text>
            <View style={styles.otpCodeBox}>
              <Text style={styles.otpCodeText}>{effectiveOtp}</Text>
            </View>
          </View>
        )}

        {/* 2. Real-Time Order Stepper Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order Status</Text>

          {isCancelled ? (
            <View style={styles.cancelledBox}>
              <Ionicons name="close-circle" size={28} color="#EF4444" />
              <Text style={styles.cancelledText}>This order was cancelled</Text>
            </View>
          ) : (
            <View style={styles.stepperContainer}>
              {TRACKING_STEPS.map((step, idx) => {
                const isPassed = idx < currentStep;
                const isCurrent = idx === currentStep;
                const isUpcoming = idx > currentStep;

                return (
                  <View key={step.key} style={styles.stepRow}>
                    {/* Left Icon & Connector Line */}
                    <View style={styles.stepIndicatorCol}>
                      <View
                        style={[
                          styles.stepIconCircle,
                          isPassed && styles.stepCirclePassed,
                          isCurrent && styles.stepCircleCurrent,
                          isUpcoming && styles.stepCircleUpcoming,
                        ]}
                      >
                        <Ionicons
                          name={isPassed ? "checkmark" : step.icon}
                          size={16}
                          color={isUpcoming ? "#9CA3AF" : "#FFFFFF"}
                        />
                      </View>
                      {idx < TRACKING_STEPS.length - 1 && (
                        <View
                          style={[
                            styles.stepConnector,
                            isPassed && styles.stepConnectorPassed,
                          ]}
                        />
                      )}
                    </View>

                    {/* Right Step Text */}
                    <View style={styles.stepInfoCol}>
                      <Text
                        style={[
                          styles.stepTitle,
                          isCurrent && styles.stepTitleCurrent,
                          isUpcoming && styles.stepTitleUpcoming,
                        ]}
                      >
                        {step.title}
                      </Text>
                      <Text style={styles.stepSubtitle}>{step.subtitle}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* 3. Delivery Partner Card (when assigned) */}
        {order.deliveryPartnerName ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Delivery Partner</Text>
            <View style={styles.partnerRow}>
              <View style={styles.partnerAvatar}>
                <Ionicons name="bicycle" size={24} color={colors.primary[500]} />
              </View>
              <View style={styles.partnerInfo}>
                <Text style={styles.partnerName}>
                  {order.deliveryPartnerName}
                </Text>
                <Text style={styles.partnerRole}>Assigned Delivery Partner</Text>
              </View>
              {order.deliveryPartnerPhone ? (
                <TouchableOpacity
                  style={styles.callBtn}
                  onPress={() => handleCall(order.deliveryPartnerPhone)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="call" size={18} color="#FFFFFF" />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        ) : null}

        {/* 4. Delivery Address */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <View style={styles.addressRow}>
            <Ionicons name="location-outline" size={20} color={colors.primary[500]} />
            <Text style={styles.addressText}>
              {order.deliveryAddress || "Address provided during checkout"}{" "}
              {order.pinCode ? `· ${order.pinCode}` : ""}
            </Text>
          </View>
        </View>

        {/* 5. Ordered Items Summary */}
        {order.items && order.items.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Items in this Order</Text>
            <View style={styles.itemsList}>
              {order.items.map((item, i) => (
                <View key={item.id || i} style={styles.itemRow}>
                  <Text style={styles.itemName}>
                    {item.name} <Text style={styles.itemQty}>× {item.quantity}</Text>
                  </Text>
                  <Text style={styles.itemPrice}>
                    ₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>
                ₹{(order.totalAmount || 0).toFixed(2)}
              </Text>
            </View>
            <Text style={styles.paymentMethodText}>
              Payment: {(order.paymentMethod || "ONLINE").toUpperCase()}{" "}
              {order.paymentStatus === "paid" ? "· Paid" : ""}
            </Text>
          </View>
        )}

        {/* 6. Order Actions & Compliance */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order Options</Text>
          <View style={{ gap: 10, marginTop: 8 }}>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity
                style={[styles.actionBtn, { flex: 1, backgroundColor: "#F3F4F6" }]}
                onPress={handleViewInvoice}
                activeOpacity={0.7}
              >
                <Ionicons name="document-text-outline" size={18} color="#1F2937" />
                <Text style={styles.actionBtnText}>Tax Invoice</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, { flex: 1, backgroundColor: "#F3F4F6" }]}
                onPress={handleAddInstructions}
                activeOpacity={0.7}
              >
                <Ionicons name="chatbox-ellipses-outline" size={18} color="#1F2937" />
                <Text style={styles.actionBtnText}>Instructions</Text>
              </TouchableOpacity>
            </View>

            {/* If order is still placed / preparing, allow cancellation */}
            {currentStep <= 1 && !isCancelled && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: "#FEE2E2" }]}
                onPress={handleCancelOrder}
                disabled={isCancelling}
                activeOpacity={0.7}
              >
                {isCancelling ? (
                  <ActivityIndicator size="small" color="#DC2626" />
                ) : (
                  <>
                    <Ionicons name="close-circle-outline" size={18} color="#DC2626" />
                    <Text style={[styles.actionBtnText, { color: "#DC2626" }]}>
                      Cancel Order & Refund
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            )}

            {/* If order is delivered or cancelled, show 1-click reorder */}
            {(currentStep === 4 || isCancelled) && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.primary[500] }]}
                onPress={handleReorder}
                disabled={isReordering}
                activeOpacity={0.7}
              >
                {isReordering ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="repeat-outline" size={18} color="#FFFFFF" />
                    <Text style={[styles.actionBtnText, { color: "#FFFFFF" }]}>
                      1-Click Re-order
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  headerCenter: {
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  headerSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#6B7280",
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "#065F46",
  },

  container: {
    padding: 16,
    gap: 14,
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
    color: "#6B7280",
    fontFamily: theme.typography.family.medium,
  },
  errorTitle: {
    marginTop: 12,
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  homeBtn: {
    marginTop: 16,
    backgroundColor: colors.primary[500],
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  homeBtnText: {
    color: "#FFFFFF",
    fontFamily: theme.typography.family.bold,
  },

  // Floating Toast
  toastWrapper: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 999,
  },
  toastCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  toastText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
  },
  toastCloseBtn: {
    padding: 4,
  },

  // Cards
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    ...theme.shadow.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
    marginBottom: 14,
  },

  // OTP Card
  otpCard: {
    backgroundColor: "#FFF7ED",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: "#FED7AA",
    alignItems: "center",
    gap: 8,
  },
  otpHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  otpCardTitle: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#C2410C",
  },
  otpCardSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#9A3412",
    textAlign: "center",
  },
  otpCodeBox: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FDBA74",
    marginTop: 4,
  },
  otpCodeText: {
    fontSize: 26,
    fontFamily: theme.typography.family.bold,
    color: "#C2410C",
    letterSpacing: 4,
  },

  // Stepper
  stepperContainer: {
    gap: 0,
  },
  stepRow: {
    flexDirection: "row",
    minHeight: 56,
  },
  stepIndicatorCol: {
    alignItems: "center",
    width: 32,
  },
  stepIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },
  stepCirclePassed: {
    backgroundColor: "#10B981",
  },
  stepCircleCurrent: {
    backgroundColor: colors.primary[500],
  },
  stepCircleUpcoming: {
    backgroundColor: "#F3F4F6",
  },
  stepConnector: {
    width: 2,
    flex: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 2,
  },
  stepConnectorPassed: {
    backgroundColor: "#10B981",
  },
  stepInfoCol: {
    flex: 1,
    paddingLeft: 12,
    paddingBottom: 16,
  },
  stepTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.semiBold,
    color: "#111827",
  },
  stepTitleCurrent: {
    color: colors.primary[600],
    fontFamily: theme.typography.family.bold,
  },
  stepTitleUpcoming: {
    color: "#9CA3AF",
  },
  stepSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginTop: 2,
  },

  cancelledBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEF2F2",
    padding: 12,
    borderRadius: 10,
  },
  cancelledText: {
    color: "#EF4444",
    fontFamily: theme.typography.family.bold,
  },

  // Partner Card
  partnerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  partnerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFF7ED",
    justifyContent: "center",
    alignItems: "center",
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  partnerRole: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
  },
  callBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
  },

  // Address
  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  addressText: {
    flex: 1,
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#4B5563",
    lineHeight: 18,
  },

  // Items
  itemsList: {
    gap: 8,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemName: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#374151",
  },
  itemQty: {
    fontFamily: theme.typography.family.semiBold,
    color: "#6B7280",
  },
  itemPrice: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: "#111827",
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  totalValue: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: colors.primary[600],
  },
  paymentMethodText: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginTop: 4,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  actionBtnText: {
    fontSize: 13,
    fontFamily: theme.typography.family.semiBold,
    color: "#1F2937",
  },
  deliveredRatingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  deliveredHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  deliveredBadgeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  deliveredHeaderTextWrap: {
    flex: 1,
  },
  deliveredTitle: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  deliveredSubtitle: {
    fontSize: 12.5,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginTop: 2,
    lineHeight: 18,
  },
  quickStarsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  quickStarBtn: {
    padding: 4,
  },
  rateReviewCtaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.primary[500],
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: colors.primary[500],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  rateReviewCtaText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
});
