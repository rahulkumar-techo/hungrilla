import React, { useCallback, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import {
  colors,
  spacing,
  radius,
  typography,
  card,
  shadow,
} from "@/themes";
import type { UserOrderQueryOrder } from "../order.types";
import { useLiveStatusUpdate } from "../hooks";
import {
  OrderDetailBottomSheet,
  OrderDetailBottomSheetRef,
} from "./OrderDetailBottomSheet";

// ─── Step timeline ──────────────────────────────────────────────────────────
const STEPS = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out For Delivery",
  "Delivered",
] as const;

const getOrderTitle = (items: UserOrderQueryOrder["items"]): string => {
  if (!items?.length) return "Food Order";
  if (items.length === 1) return items[0].name;
  return `${items[0].name} +${items.length - 1} more`;
};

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

const getStatusSubtext = (step: number, cancelled: boolean) => {
  if (cancelled) return "Order was cancelled";
  switch (step) {
    case 0:
      return "Order placed, waiting for confirmation";
    case 1:
      return "Restaurant confirmed your order";
    case 2:
      return "Kitchen is preparing your food";
    case 3:
      return "Order is out for delivery";
    case 4:
      return "Order has been delivered";
    default:
      return `${STEPS[step] || "Processing"} your order`;
  }
};

// ─── Component ──────────────────────────────────────────────────────────────
export interface CurrentOrderCardProps {
  order: UserOrderQueryOrder;
  onTrackOrder?: (orderId: string) => void;
}

const CurrentOrderCard = React.memo(function CurrentOrderCard({
  order: initialOrder,
  onTrackOrder,
}: CurrentOrderCardProps) {
  const sheetRef = useRef<OrderDetailBottomSheetRef>(null);

  const {
    order: liveOrderData,
    currentStep,
    isCancelled: cancelled,
    isOutForDelivery: outForDelivery,
    effectiveOtp,
  } = useLiveStatusUpdate<UserOrderQueryOrder>({
    orderId: initialOrder.id,
    initialOrder,
    enableToast: false,
  });

  const order = (liveOrderData || initialOrder) as UserOrderQueryOrder;
  const verificationOtp = effectiveOtp || order.deliveryVerificationCode;
  const title = getOrderTitle(order.items || []);
  const placedAt = formatPlacedAt(order.createdAt);
  const estimatedReadyAt =
    order.estimatedReadyAt || (order as any).estimatedDeliveryTime || null;

  const [hasMountedSheet, setHasMountedSheet] = React.useState(false);

  const handleOpenSheet = useCallback(() => {
    if (!hasMountedSheet) {
      setHasMountedSheet(true);
      requestAnimationFrame(() => {
        sheetRef.current?.present();
      });
    } else {
      sheetRef.current?.present();
    }
  }, [hasMountedSheet]);

  return (
    <>
      {/* ─── COMPACT ORDER CARD (Title + Steps) ─── */}
      <Pressable
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        onPress={handleOpenSheet}
      >
        {/* Header */}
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
            <Text style={styles.restaurantName} numberOfLines={1}>
              {title}
            </Text>
            <Text style={styles.statusSubtext}>
              {getStatusSubtext(currentStep, cancelled)}
            </Text>
          </View>
        </View>

        {/* 5-Step Timeline */}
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

        {/* Bottom Details Prompt Footer */}
        <View style={styles.cardFooter}>
          <Text style={styles.cardFooterText}>Tap to view full details</Text>
          <Ionicons
            name="chevron-forward"
            size={14}
            color={colors.primary[500]}
          />
        </View>
      </Pressable>

      {/* ─── LAZY LOADED ORDER DETAILS BOTTOM SHEET ─── */}
      {hasMountedSheet && (
        <OrderDetailBottomSheet
          ref={sheetRef}
          order={order}
          title={title}
          placedAt={placedAt}
          cancelled={cancelled}
          outForDelivery={outForDelivery}
          verificationOtp={verificationOtp}
          estimatedReadyAt={estimatedReadyAt}
          onTrackOrder={onTrackOrder}
        />
      )}
    </>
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
  cardPressed: {
    opacity: 0.94,
    backgroundColor: colors.surface.pressed,
  },
  header: { gap: spacing[2] },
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
    fontSize: typography.size.sm,
    fontFamily: typography.family.medium,
    color: colors.text.secondary,
  },
  restaurantRow: { gap: 2 },
  restaurantName: {
    fontSize: typography.size.lg,
    fontFamily: typography.family.semiBold,
    color: colors.text.primary,
  },
  statusSubtext: {
    fontSize: typography.size.sm,
    fontFamily: typography.family.regular,
    color: colors.text.secondary,
  },

  // Timeline
  timelineContainer: {
    marginTop: spacing[3],
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[1],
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

  // Card Footer Prompt
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: spacing[3],
    paddingTop: spacing[2],
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    gap: 4,
  },
  cardFooterText: {
    fontSize: typography.size.xs,
    fontFamily: typography.family.medium,
    color: colors.primary[500],
  },
});
