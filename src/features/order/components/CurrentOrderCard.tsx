import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import {
  colors,
  spacing,
  radius,
  typography,
  button,
  card,
  shadow,
  theme,
} from "@/themes";
import type { UserOrderQueryOrder } from "../order.types";

// ─── Step timeline ──────────────────────────────────────────────────────────
// Only the 5 states that form a real linear progression live in the timeline.
// Cancellation is a terminal state, not a step along this path — a cancelled
// order never passed through "Out For Delivery" — so it's handled separately
// below instead of being appended here. Appending it was also what caused the
// overflow: the row was laid out for 5 fixed-width (58px) labels, not 6.
const STEPS = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out For Delivery",
  "Delivered",
] as const;

const getStepIndex = (status: string) => {
  switch (status?.toLowerCase()) {
    case "pending":
    case "placed":
      return 0;

    case "accepted":
    case "confirmed":
      return 1;

    case "preparing":
      return 2;

    case "ready":
    case "picked_up":
    case "on_the_way":
    case "out_for_delivery":
      return 3;

    case "delivered":
      return 4;

    default:
      return 0;
  }
};

const isOutForDelivery = (status: string) => {
  const normalized = status?.toLowerCase();
  return (
    normalized === "picked_up" ||
    normalized === "on_the_way" ||
    normalized === "out_for_delivery"
  );
};


const isCancelled = (status: string) => status?.toLowerCase() === "cancelled";

const getOrderTitle = (items: UserOrderQueryOrder["items"]): string => {
  if (!items.length) return "Food Order";
  if (items.length === 1) return items[0].name;
  return `${items[0].name} +${items.length - 1} more`;
};

const formatCurrency = (amount: number) => `₹${amount.toFixed(2)}`;

const formatPlacedAt = (iso?: string) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatTime = (iso?: string | null) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const iconSize = { sm: 16, md: 18 };

// ─── Component ──────────────────────────────────────────────────────────────
export interface CurrentOrderCardProps {
  order: UserOrderQueryOrder;
  onTrackOrder?: (orderId: string) => void;
}

const CurrentOrderCard = React.memo(function CurrentOrderCard({
  order,
  onTrackOrder,
}: CurrentOrderCardProps) {
  const cancelled = isCancelled(order.orderStatus);
  const currentStep = getStepIndex(order.orderStatus);
  const title = getOrderTitle(order.items);
  const placedAt = formatPlacedAt(order.createdAt);

  return (
    <View style={styles.card}>
      {/* ─── HEADER ─── */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.liveBadge}>
            <View
              style={[styles.liveDot, cancelled && styles.cancelledDot]}
            />
            <Text style={[styles.liveText, cancelled && styles.cancelledText]}>
              {cancelled ? "CANCELLED" : "LIVE"}
            </Text>
          </View>
          <Text style={styles.orderNumber}>#{order.id}</Text>
        </View>

        <View style={styles.restaurantRow}>
          <Text style={styles.restaurantName}>{title}</Text>
          <Text style={styles.statusSubtext}>
            {cancelled ? "Order was cancelled" : `${STEPS[currentStep]} your order`}
          </Text>
        </View>
      </View>

      {/* ─── DETAILS ─── */}
      <View style={styles.expandedContent}>
        {/* Timeline — only shown for orders still on the normal path */}
        {!cancelled && (
          <View style={styles.timelineContainer}>
            <View style={styles.timelineRow}>
              {STEPS.map((step, index) => {
                const isCompleted = index < currentStep;
                const isCurrent = index === currentStep;
                const isLast = index === STEPS.length - 1;

                return (
                  <React.Fragment key={step}>
                    <View style={styles.dotContainer}>
                      <View
                        style={[
                          styles.dot,
                          isCompleted && styles.completedDot,
                          isCurrent && styles.activeDotWrapper,
                        ]}
                      >
                        {isCurrent && <View style={styles.activeDotInner} />}
                      </View>
                    </View>

                    {!isLast && (
                      <View
                        style={[
                          styles.line,
                          index < currentStep && styles.activeLine,
                        ]}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </View>

            <View style={styles.labelsRow}>
              {STEPS.map((step, index) => {
                const isCurrent = index === currentStep;
                return (
                  <Text
                    key={step}
                    style={[
                      styles.stepLabel,
                      isCurrent && styles.activeStepLabel,
                    ]}
                    numberOfLines={1}
                  >
                    {step}
                  </Text>
                );
              })}
            </View>
          </View>
        )}

        {/* Meta row: placed time + payment */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons
              name="calendar-outline"
              size={iconSize.sm}
              color={colors.text.secondary}
            />
            <Text style={styles.metaText}>{placedAt || "Just now"}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons
              name={
                order.paymentMethod === "cod" ? "cash-outline" : "card-outline"
              }
              size={iconSize.sm}
              color={colors.text.secondary}
            />
            <Text style={styles.metaText}>
              {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online"}
              {order.paymentStatus === "paid" ? " · Paid" : ""}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Delivery partner */}
        {order.deliveryPartnerName ? (
          <View style={styles.infoRow}>
            <Ionicons
              name="bicycle-outline"
              size={iconSize.sm}
              color={colors.text.secondary}
            />
            <Text style={styles.infoText}>
              {order.deliveryPartnerName}
              {order.deliveryPartnerId ? ` · ${order.deliveryPartnerId}` : ""}
            </Text>
          </View>
        ) : null}

        {/* Delivery address */}
        <View style={styles.infoRow}>
          <Ionicons
            name="location-outline"
            size={iconSize.sm}
            color={colors.text.secondary}
          />
          <Text style={styles.infoText}>
            {order.deliveryAddress}
            {order.pinCode ? ` - ${order.pinCode}` : ""}
          </Text>
        </View>

        {/* Customer */}
        <View style={styles.infoRow}>
          <Ionicons
            name="person-outline"
            size={iconSize.sm}
            color={colors.text.secondary}
          />
          <Text style={styles.infoText}>
            {order.customerName}
            {order.customerPhone ? ` · ${order.customerPhone}` : ""}
          </Text>
        </View>

        <View style={styles.divider} />

        {/* Order summary */}
        <View style={styles.summaryBox}>
          {order.items.map((item) => (
            <View style={styles.summaryRow} key={item.id}>
              <Text style={styles.summaryName}>
                {item.quantity} × {item.name}
              </Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(item.price * item.quantity)}
              </Text>
            </View>
          ))}

          <View style={styles.dividerSoft} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryLabel}>
              {formatCurrency(order.subtotal)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery fee</Text>
            <Text style={styles.summaryLabel}>
              {formatCurrency(order.deliveryCharge)}
            </Text>
          </View>
          <View style={[styles.summaryRow, styles.summaryTotal]}>
            <Text style={styles.summaryTotalLabel}>Total</Text>
            <Text style={styles.summaryTotalValue}>
              {formatCurrency(order.totalAmount)}
            </Text>
          </View>
        </View>

        {/* Track button — no point tracking a cancelled order */}

        {/* ─── ACTION BUTTON ─── */}
        {!cancelled && isOutForDelivery(order.orderStatus) && (
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => onTrackOrder?.(order.id)}
          >
            <Ionicons
              name="map-outline"
              size={iconSize.md}
              color={colors.text.inverse}
            />
            <Text style={styles.buttonText}>
              Track Live Location
            </Text>
          </Pressable>
        )}

        {/* ─── ESTIMATED TIME & DELIVERY OTP SECTION ─── */}
        {!cancelled && (order.estimatedReadyAt || order.deliveryVerificationCode) ? (
          <View style={styles.etaOtpCard}>
            {order.estimatedReadyAt ? (
              <View style={styles.etaRow}>
                <View style={styles.etaIconBox}>
                  <Ionicons
                    name="timer-outline"
                    size={20}
                    color={colors.primary[500]}
                  />
                </View>
                <View style={styles.etaContent}>
                  <View style={styles.etaHeaderRow}>
                    <Text style={styles.etaTitle}>Estimated Ready By</Text>
                    {typeof order.etaExtensionsCount === "number" && order.etaExtensionsCount > 0 ? (
                      <View style={styles.etaExtensionBadge}>
                        <Text style={styles.etaExtensionText}>
                          +{order.etaExtensionsCount} Extended
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.etaTime}>
                    {formatTime(order.estimatedReadyAt)}
                  </Text>
                </View>
              </View>
            ) : null}

            {order.estimatedReadyAt && order.deliveryVerificationCode ? (
              <View style={styles.etaOtpDivider} />
            ) : null}

            {order.deliveryVerificationCode ? (
              <View style={styles.otpRow}>
                <View style={styles.otpLeft}>
                  <View style={styles.otpIconBox}>
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={18}
                      color="#7C3AED"
                    />
                  </View>
                  <View style={styles.otpTextContainer}>
                    <Text style={styles.otpLabel}>Delivery Verification Code</Text>
                    <Text style={styles.otpHint}>
                      Share this OTP with rider upon delivery
                    </Text>
                  </View>
                </View>
                <View style={styles.otpBadge}>
                  <Text style={styles.otpValue}>
                    {order.deliveryVerificationCode}
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
});

export default CurrentOrderCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface.primary,
    borderRadius: card.radius,
    borderWidth: 1,
    borderColor: colors.border.light,
    padding: card.padding,
    marginBottom: spacing[3],
    ...shadow.sm,
  },
  header: { gap: spacing[3] },
  topRow: { flexDirection: "row", alignItems: "center" },
  liveBadge: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.danger[500],
  },
  cancelledDot: { backgroundColor: colors.text.tertiary },
  liveText: {
    fontSize: typography.size.sm + 1,
    fontFamily: typography.family.bold,
    color: colors.danger[500],
  },
  cancelledText: { color: colors.text.tertiary },
  orderNumber: {
    flex: 1,
    textAlign: "right",
    marginRight: spacing[2],
    fontSize: typography.size.sm,
    fontFamily: typography.family.medium,
    color: colors.text.secondary,
  },
  restaurantRow: { gap: spacing[1] },
  restaurantName: {
    fontSize: typography.size.lg,
    fontFamily: typography.family.semiBold,
    color: colors.text.primary,
  },
  statusSubtext: {
    fontSize: typography.size.md,
    fontFamily: typography.family.regular,
    color: colors.text.secondary,
  },
  expandedContent: {
    marginTop: spacing[5],
    paddingTop: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  timelineContainer: { marginVertical: spacing[2] },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[2],
  },
  dotContainer: {
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border.strong,
    backgroundColor: colors.surface.primary,
  },
  completedDot: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[500],
  },
  activeDotWrapper: {
    width: 18,
    height: 18,
    borderRadius: radius.full,
    backgroundColor: colors.warning[50],
    justifyContent: "center",
    alignItems: "center",
  },
  activeDotInner: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    backgroundColor: colors.warning[500],
  },
  line: { flex: 1, height: 2, backgroundColor: colors.border.strong },
  activeLine: { backgroundColor: colors.primary[500] },
  labelsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing[2],
  },
  stepLabel: {
    fontSize: typography.size.xs,
    fontFamily: typography.family.regular,
    color: colors.text.tertiary,
    textAlign: "center",
    width: 58,
  },
  activeStepLabel: {
    fontFamily: typography.family.semiBold,
    color: colors.text.primary,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing[3],
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    flex: 1,
  },
  metaText: {
    fontSize: typography.size.sm,
    fontFamily: typography.family.regular,
    color: colors.text.secondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: spacing[3],
  },
  dividerSoft: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: spacing[2],
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[2],
    marginBottom: spacing[2],
  },
  infoText: {
    flex: 1,
    fontSize: typography.size.sm,
    fontFamily: typography.family.regular,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight.sm,
  },
  summaryBox: {
    backgroundColor: colors.surface.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    padding: spacing[3],
    marginBottom: spacing[4],
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[2],
  },
  summaryName: {
    flex: 1,
    fontSize: typography.size.sm,
    fontFamily: typography.family.regular,
    color: colors.text.primary,
  },
  summaryValue: {
    fontSize: typography.size.sm,
    fontFamily: typography.family.medium,
    color: colors.text.primary,
  },
  summaryLabel: {
    fontSize: typography.size.sm,
    fontFamily: typography.family.regular,
    color: colors.text.secondary,
  },
  summaryTotal: { marginTop: spacing[1] },
  summaryTotalLabel: {
    fontSize: typography.size.base,
    fontFamily: typography.family.semiBold,
    color: colors.text.primary,
  },
  summaryTotalValue: {
    fontSize: typography.size.base,
    fontFamily: typography.family.bold,
    color: colors.text.primary,
  },
  button: {
    height: button.height.md,
    borderRadius: button.radius,
    lineHeight: theme.typography.lineHeight["4xl"],
    backgroundColor: colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
  },
  buttonPressed: { backgroundColor: colors.primary[600] },
  buttonText: {
    fontSize: typography.size.md,
    fontFamily: typography.family.semiBold,
    color: colors.text.inverse,
  },

  actionContainer: {
    padding: spacing[6],
    backgroundColor: colors.surface.secondary,
  },
  buttonTextDisabled: {
    color: colors.text.disabled,
  },

  // ─── ETA & Delivery OTP Card ───
  etaOtpCard: {
    backgroundColor: colors.surface.secondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border.light,
    padding: spacing[3],
    marginTop: spacing[3],
  },
  etaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  etaIconBox: {
    width: 38,
    height: 38,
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
  etaOtpDivider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: spacing[3],
  },
  otpRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[2],
  },
  otpLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    flex: 1,
  },
  otpIconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: "#F5F3FF",
    justifyContent: "center",
    alignItems: "center",
  },
  otpTextContainer: {
    flex: 1,
  },
  otpLabel: {
    fontSize: typography.size.xs,
    fontFamily: typography.family.bold,
    color: colors.text.primary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  otpHint: {
    fontSize: 11,
    fontFamily: typography.family.regular,
    color: colors.text.secondary,
    marginTop: 1,
  },
  otpBadge: {
    backgroundColor: "#EDE9FE",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#DDD6FE",
  },
  otpValue: {
    fontSize: 16,
    fontFamily: typography.family.bold,
    color: "#6D28D9",
    letterSpacing: 2,
  },
});
