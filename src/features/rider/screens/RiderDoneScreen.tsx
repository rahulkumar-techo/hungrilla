import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { theme } from "@/themes";
import { useUserStore } from "@/store/user.store";
import RiderHeader from "../components/RiderHeader";
import { useDeliveredItems, useRiderEarnings } from "../hooks/userRider";
import { DeliveredOrder } from "../api/rider-api.type";
import DeliveredOrderDetailsBottomSheet, {
  DeliveredOrderDetailsBottomSheetRef,
} from "../components/DeliveredOrderDetailsBottomSheet";

const TAB_BAR_HEIGHT = 64;

/**
 * Format timestamp to 12-hour time string
 */
const formatTime = (isoString?: string) => {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

/**
 * Format timestamp to human readable date string
 */
const formatDate = (isoString?: string) => {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  return d.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/**
 * Format full order UUID into a clean short identifier
 */
const formatOrderId = (id: string) => {
  if (!id) return "";
  const parts = id.split("-");
  if (parts.length > 1) {
    return `#${parts[parts.length - 1].toUpperCase()}`;
  }
  return `#${id.slice(-6).toUpperCase()}`;
};

export default function RiderDoneScreen() {
  const user = useUserStore((state) => state.user);
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const [refreshing, setRefreshing] = useState(false);

  // Ref to control the details BottomSheetModal
  const detailsSheetRef = useRef<DeliveredOrderDetailsBottomSheetRef>(null);

  // Fetch delivered orders for the current delivery partner
  const {
    data: deliveredData,
    isLoading: isOrdersLoading,
    error: ordersError,
    refetch: refetchOrders,
  } = useDeliveredItems({
    riderId: user?.id,
    status: "delivered",
    page: 1,
    limit: 20,
  });

  // Fetch earnings summary metrics for the current rider
  const {
    data: earnedData,
    isLoading: isEarningsLoading,
    refetch: refetchEarnings,
  } = useRiderEarnings();

  // Pull-to-refresh handler for both orders and earnings
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchOrders(), refetchEarnings()]);
    } finally {
      setRefreshing(false);
    }
  }, [refetchOrders, refetchEarnings]);

  // Open the bottom sheet with all details for the tapped order card
  const handleOrderCardPress = useCallback((order: DeliveredOrder) => {
    detailsSheetRef.current?.present(order);
  }, []);

  const orders: DeliveredOrder[] = deliveredData?.orders ?? [];
  const totalDeliveries = deliveredData?.total ?? orders.length;

  const todayEarnings = earnedData?.todayEarnings ?? 0;
  const completedToday = earnedData?.completedToday ?? 0;
  const weekEarnings = earnedData?.weekEarnings ?? 0;
  const unpaidEarnings = earnedData?.unpaidTotal ?? 0;
  const totalLifetimeEarnings = earnedData?.totalEarnings ?? 0;
  const totalCompletedTrips = earnedData?.completedTrips ?? totalDeliveries;

  return (
    <Screen safeArea={["top"]}>
      <RiderHeader title="Completed Deliveries" showMenuIcon />

      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary[500]]}
            tintColor={theme.colors.primary[500]}
          />
        }
      >
        {/* ========================================================================= */}
        {/* 1. HERO EARNINGS CARD: Today's Summary                                    */}
        {/* ========================================================================= */}
        <View style={styles.earningsHeroCard}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroLabel}>TODAY&apos;S EARNINGS</Text>
              {isEarningsLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" style={{ marginTop: 6 }} />
              ) : (
                <Text style={styles.heroAmount}>₹{todayEarnings}</Text>
              )}
            </View>

            {/* Trophy Icon Badge */}
            <View style={styles.trophyCircle}>
              <Ionicons name="trophy" size={32} color="#FBBF24" />
            </View>
          </View>

          {/* Sub Stats Row inside Hero Card */}
          <View style={styles.heroStatsRow}>
            <View style={styles.subStat}>
              <Text style={styles.subStatLabel}>Today&apos;s Trips</Text>

              <Text style={styles.subStatValue}>
                {isEarningsLoading ? "..." : completedToday}
              </Text>
            </View>

            <View style={styles.verticalDivider} />

            <View style={styles.subStat}>
              <Text style={styles.subStatLabel}>This Week</Text>
              <Text style={styles.subStatValue}>
                {isEarningsLoading ? "..." : `₹${weekEarnings}`}
              </Text>
            </View>

            <View style={styles.verticalDivider} />

            <View style={styles.subStat}>
              <Text style={styles.subStatLabel}>Unpaid Payout</Text>
              <Text style={styles.subStatValue}>
                {isEarningsLoading ? "..." : `₹${unpaidEarnings}`}
              </Text>
            </View>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 2. LIFETIME METRICS GRID                                                  */}
        {/* ========================================================================= */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIconBadge, { backgroundColor: "#DCFCE7" }]}>
              <Ionicons name="wallet-outline" size={18} color="#16A34A" />
            </View>
            <Text style={styles.statHeading}>TOTAL EARNED</Text>
            <Text style={styles.statValue}>
              {isEarningsLoading ? "..." : `₹${totalLifetimeEarnings}`}
            </Text>
            <Text style={styles.statSub}>Lifetime earnings</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconBadge, { backgroundColor: "#EDE9FE" }]}>
              <Ionicons name="checkmark-done-circle-outline" size={18} color="#7C3AED" />
            </View>
            <Text style={styles.statHeading}>TOTAL DELIVERIES</Text>
            <Text style={styles.statValue}>
              {isEarningsLoading ? "..." : totalCompletedTrips}
            </Text>
            <Text style={styles.statSub}>Completed trips</Text>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 3. SECTION HEADER                                                         */}
        {/* ========================================================================= */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Delivered Orders</Text>
          {orders.length > 0 && (
            <Text style={styles.sectionBadge}>{orders.length} Completed (Tap for details)</Text>
          )}
        </View>

        {/* ========================================================================= */}
        {/* 4. ORDERS LIST & LIFECYCLE STATES                                         */}
        {/* ========================================================================= */}
        {isOrdersLoading && !refreshing ? (
          <View style={styles.centeredCard}>
            <ActivityIndicator size="large" color={theme.colors.primary[500]} />
            <Text style={styles.loadingText}>Loading delivered orders...</Text>
          </View>
        ) : ordersError ? (
          <View style={styles.centeredCard}>
            <Ionicons name="alert-circle-outline" size={32} color={theme.colors.danger[500]} />
            <Text style={styles.errorTitle}>Failed to load deliveries</Text>
            <Text style={styles.errorSubtitle}>
              {ordersError.message || "Please check your network connection"}
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => refetchOrders()}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.centeredCard}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="checkmark-done-circle-outline" size={36} color={theme.colors.text.disabled} />
            </View>
            <Text style={styles.emptyTitle}>No deliveries completed yet</Text>
            <Text style={styles.emptySubtitle}>
              Orders you deliver will show up here with payment details.
            </Text>
          </View>
        ) : (
          <View style={styles.deliveriesList}>
            {orders.map((order, index) => {
              const isCOD = order.paymentMethod?.toLowerCase() === "cod";
              const itemsDescription =
                order.items && order.items.length > 0
                  ? order.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")
                  : `Order ${formatOrderId(order.id)}`;

              const riderEarning = order.riderFee ?? order.deliveryCharge ?? 0;
              const deliveryTime =
                formatTime(order.deliveryVerificationVerifiedAt || order.updatedAt || order.createdAt);
              const deliveryDate =
                formatDate(order.deliveryVerificationVerifiedAt || order.updatedAt || order.createdAt);

              return (
                <View key={order.id}>
                  {/* Clickable order card row that triggers the BottomSheet */}
                  <TouchableOpacity
                    style={styles.deliveryRow}
                    onPress={() => handleOrderCardPress(order)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.deliveryLeft}>
                      {/* Items Summary & Customer */}
                      <Text style={styles.deliveryTitle} numberOfLines={1}>
                        {itemsDescription}
                      </Text>

                      <Text style={styles.customerSub} numberOfLines={1}>
                        {formatOrderId(order.id)} {order.customerName ? `• ${order.customerName}` : ""}
                      </Text>

                      {order.deliveryAddress ? (
                        <Text style={styles.addressText} numberOfLines={1}>
                          <Ionicons name="location-outline" size={11} color={theme.colors.text.tertiary} />{" "}
                          {order.deliveryAddress}
                        </Text>
                      ) : null}

                      {/* Time and Payment Badges */}
                      <View style={styles.timeTagRow}>
                        <Text style={styles.deliveryTime}>
                          {deliveryTime}
                          {deliveryDate ? ` (${deliveryDate})` : ""}
                        </Text>
                        <View style={[styles.paymentBadge, isCOD ? styles.codBadge : styles.onlineBadge]}>
                          <Text style={[styles.paymentText, isCOD ? styles.codText : styles.onlineText]}>
                            {isCOD ? "COD" : "ONLINE"}
                          </Text>
                        </View>
                        {order.paymentStatus ? (
                          <View
                            style={[
                              styles.paymentBadge,
                              order.paymentStatus === "paid" ? styles.paidBadge : styles.pendingBadge,
                            ]}
                          >
                            <Text
                              style={[
                                styles.paymentText,
                                order.paymentStatus === "paid" ? styles.paidText : styles.pendingText,
                              ]}
                            >
                              {order.paymentStatus.toUpperCase()}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </View>

                    {/* Earnings & Bill with chevron indicator */}
                    <View style={styles.deliveryRight}>
                      <View style={styles.earningChevronRow}>
                        <Text style={styles.earningGreenText}>
                          +₹{riderEarning}
                        </Text>
                        <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
                      </View>
                      <Text style={styles.billText}>
                        Bill: ₹{order.totalAmount}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {index < orders.length - 1 && <View style={styles.divider} />}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* ========================================================================= */}
      {/* 5. BOTTOM SHEET MODAL: Order Details Full View                           */}
      {/* ========================================================================= */}
      <DeliveredOrderDetailsBottomSheet ref={detailsSheetRef} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 16,
  },
  earningsHeroCard: {
    backgroundColor: "#10B981",
    borderRadius: 22,
    padding: 20,
    ...theme.shadow.sm,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#D1FAE5",
    letterSpacing: 0.6,
  },
  heroAmount: {
    fontSize: 30,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    marginTop: 2,
  },
  trophyCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  heroStatsRow: {
    flexDirection: "row",
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.2)",
  },
  subStat: {
    flex: 1,
  },
  subStatLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#D1FAE5",
  },
  subStatValue: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    marginTop: 2,
  },
  verticalDivider: {
    width: 1,
    height: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    marginHorizontal: 10,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
  statIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statHeading: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.secondary,
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 20,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  statSub: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  sectionBadge: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  centeredCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    gap: 8,
    minHeight: 180,
  },
  loadingText: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
    marginTop: 6,
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.surface.disabled,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 15,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  emptySubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    textAlign: "center",
    paddingHorizontal: 16,
  },
  errorTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.danger[600],
  },
  errorSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
  },
  deliveriesList: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
  deliveryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 12,
    gap: 12,
  },
  deliveryLeft: {
    flex: 1,
    gap: 3,
  },
  deliveryTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  customerSub: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  addressText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
    marginTop: 1,
  },
  timeTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
    flexWrap: "wrap",
  },
  deliveryTime: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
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
  paidBadge: {
    backgroundColor: theme.colors.success[50],
  },
  pendingBadge: {
    backgroundColor: theme.colors.warning[50],
  },
  paymentText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
  },
  codText: {
    color: "#D97706",
  },
  onlineText: {
    color: "#0284C7",
  },
  paidText: {
    color: theme.colors.success[600],
  },
  pendingText: {
    color: theme.colors.warning[500],
  },
  deliveryRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  earningChevronRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  earningGreenText: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.success[600],
  },
  billText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
  },
});
