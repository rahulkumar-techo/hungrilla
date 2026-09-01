import React from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from "react-native";
import { useRouter } from "expo-router";

// ─── Theme Tokens ───────────────────────────────────────────────
import {
    colors,
    spacing,
    radius,
    typography,
    shadow,
    button,
    card,
    layout,
    opacity as opacityToken,
} from "@/themes";
import { Order, OrderStatus } from "../order.types";

// ─── Props ──────────────────────────────────────────────────────
type OrderConfirmedCardProps = {
    onTrackOrder?: () => void;
    onBackHome?: () => void;
    order?: Order;
};

// ─── Helpers ──────────────────────────────────────────────────
const formatCurrency = (amount: number) => `₹${amount.toFixed(2)}`;

const formatOrderId = (id: string) => `#${id.slice(-6).toUpperCase()}`;

const formatPlacedAt = (isoDate: string) => {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const STATUS_LABELS: Record<OrderStatus, string> = {
    placed: "Order Placed",
    accepted: "Accepted",
    preparing: "Preparing",
    ready: "Ready for Pickup",
    picked_up: "Picked Up",
    on_the_way: "On the Way",
    delivered: "Delivered",
    cancelled: "Cancelled",
};

const isNegativeStatus = (status: OrderStatus) => status === "cancelled";

// ─── Main Component ─────────────────────────────────────────────
export default function OrderConfirmedCard({
    onTrackOrder,
    onBackHome,
    order,
}: OrderConfirmedCardProps) {
    const router = useRouter();

    const handleTrackOrder =
        onTrackOrder ??
        (() => {
            if (order) {
                router.push({
                    pathname: "/orders/trackOrder" as any,
                    params: {
                        orderId: order.id,
                        orderData: JSON.stringify(order),
                    },
                });
            } else {
                router.push("/profile/orders");
            }
        });
    const handleBackHome = onBackHome ?? (() => router.replace("/home"));

    // No order to render a bill from yet.
    if (!order) {
        return (
            <View style={styles.container}>
                <View style={styles.emptyState}>
                    <Text style={styles.subtitle}>
                        We couldn&apos;t find your order details.
                    </Text>
                </View>
                <View style={styles.actions}>
                    <TouchableOpacity
                        activeOpacity={opacityToken.pressed}
                        style={styles.primaryBtn}
                        onPress={handleBackHome}
                    >
                        <Text style={styles.primaryBtnText}>🏠 Back to Home</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    // ─── Sub-components ─────────────────────────────────────────
    const renderHeader = () => (
        <View style={styles.headerSection}>
            <View style={styles.checkContainer}>
                <View style={styles.checkCircle}>
                    <Text style={styles.checkMark}>✓</Text>
                </View>
            </View>
            <Text style={styles.title}>Order Confirmed!</Text>
            <Text style={styles.subtitle}>
                Your order will be delivered to {order.deliveryAddress}.
            </Text>
        </View>
    );

    const renderOrderInfo = () => (
        <View style={[styles.card, styles.orderInfoCard]}>
            <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Order ID</Text>
                <Text style={styles.infoValue}>{formatOrderId(order.id)}</Text>
            </View>
            <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Placed</Text>
                <Text style={styles.infoValue}>{formatPlacedAt(order.createdAt)}</Text>
            </View>
            <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Payment</Text>
                <Text style={styles.infoValue}>
                    {order.paymentMethod === "cod" ? "Cash on Delivery" : "Paid Online"}
                    {order.paymentStatus === "paid" ? " · Paid" : ""}
                </Text>
            </View>
            <View style={styles.statusRow}>
                <View
                    style={[
                        styles.statusDot,
                        isNegativeStatus(order.orderStatus) && styles.statusDotError,
                    ]}
                />
                <Text
                    style={[
                        styles.statusText,
                        isNegativeStatus(order.orderStatus) && styles.statusTextError,
                    ]}
                >
                    {STATUS_LABELS[order.orderStatus]}
                </Text>
            </View>
        </View>
    );

    const renderOrderDetails = () => (
        <View style={[styles.card, styles.detailsCard]}>
            <Text style={styles.detailsTitle}>Order Details</Text>
            <View style={styles.divider} />

            {order.items.map((item) => (
                <View style={styles.itemRow} key={item.id}>
                    <Text style={styles.itemName}>
                        {item.name} ×{item.quantity}
                    </Text>
                    <Text style={styles.itemPrice}>
                        {formatCurrency(item.price * item.quantity)}
                    </Text>
                </View>
            ))}

            <View style={styles.divider} />

            <View style={styles.itemRow}>
                <Text style={styles.itemName}>Subtotal</Text>
                <Text style={styles.itemPrice}>{formatCurrency(order.subtotal)}</Text>
            </View>
            <View style={styles.itemRow}>
                <Text style={styles.itemName}>Delivery</Text>
                <Text style={styles.itemPrice}>
                    {formatCurrency(order.deliveryCharge)}
                </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>
                    {formatCurrency(order.totalAmount)}
                </Text>
            </View>
        </View>
    );

    const renderActions = () => (
        <View style={styles.actions}>
            <TouchableOpacity
                activeOpacity={opacityToken.pressed}
                style={styles.primaryBtn}
                onPress={handleTrackOrder}
            >
                <Text style={styles.primaryBtnText}>📍 Track Order</Text>
            </TouchableOpacity>

            <TouchableOpacity
                activeOpacity={opacityToken.pressed}
                style={styles.secondaryBtn}
                onPress={handleBackHome}
            >
                <Text style={styles.secondaryBtnText}>🏠 Back to Home</Text>
            </TouchableOpacity>
        </View>
    );

    // ─── Render ─────────────────────────────────────────────────
    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {renderHeader()}
                {renderOrderInfo()}
                {renderOrderDetails()}
            </ScrollView>
            {renderActions()}
        </View>
    );
}

// ─── Styles (using ONLY theme tokens) ───────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    scrollContent: {
        paddingHorizontal: spacing[4],
        paddingTop: spacing[10],
        paddingBottom: spacing[6],
        alignItems: "center",
    },
    emptyState: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: spacing[6],
    },

    // ── Header ──────────────────────────────────────────────────
    headerSection: {
        alignItems: "center",
        marginBottom: spacing[6],
    },
    checkContainer: {
        marginBottom: spacing[5],
    },
    checkCircle: {
        width: 80,
        height: 80,
        borderRadius: radius.full,
        backgroundColor: colors.success[500],
        alignItems: "center",
        justifyContent: "center",
        ...shadow.md,
    },
    checkMark: {
        color: colors.white,
        fontSize: typography.size["3xl"],
        fontFamily: typography.family.bold,
        lineHeight: typography.lineHeight["3xl"],
    },
    title: {
        fontFamily: typography.family.semiBold,
        fontSize: typography.size["2xl"],
        lineHeight: typography.lineHeight["2xl"],
        color: colors.text.primary,
        marginBottom: spacing[2],
    },
    subtitle: {
        fontFamily: typography.family.regular,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
        color: colors.text.secondary,
        textAlign: "center",
    },

    // ── Cards ───────────────────────────────────────────────────
    card: {
        backgroundColor: colors.surface.primary,
        borderRadius: card.radius,
        padding: card.padding,
        width: "100%",
        maxWidth: layout.maxWidth,
        ...shadow.sm,
    },
    orderInfoCard: {
        marginBottom: spacing[4],
    },
    detailsCard: {
        marginBottom: spacing[6],
    },

    // ── Order Info ─────────────────────────────────────────────
    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: spacing[3],
    },
    infoLabel: {
        fontFamily: typography.family.regular,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.sm,
        color: colors.text.secondary,
    },
    infoValue: {
        fontFamily: typography.family.semiBold,
        fontSize: typography.size.base,
        lineHeight: typography.lineHeight.base,
        color: colors.text.primary,
    },
    statusRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: spacing[2],
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: radius.full,
        backgroundColor: colors.success[500],
        marginRight: spacing[2],
    },
    statusDotError: {
        backgroundColor: colors.danger[500],
    },
    statusText: {
        fontFamily: typography.family.medium,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.sm,
        color: colors.success[600],
    },
    statusTextError: {
        color: colors.danger[600],
    },

    // ── Order Details ──────────────────────────────────────────
    detailsTitle: {
        fontFamily: typography.family.semiBold,
        fontSize: typography.size.lg,
        lineHeight: typography.lineHeight.lg,
        color: colors.text.primary,
        marginBottom: spacing[3],
    },
    divider: {
        height: 1,
        backgroundColor: colors.border.light,
        marginVertical: spacing[3],
    },
    itemRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: spacing[2],
    },
    itemName: {
        fontFamily: typography.family.regular,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
        color: colors.text.secondary,
    },
    itemPrice: {
        fontFamily: typography.family.medium,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
        color: colors.text.primary,
    },
    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    totalLabel: {
        fontFamily: typography.family.semiBold,
        fontSize: typography.size.lg,
        lineHeight: typography.lineHeight.lg,
        color: colors.text.primary,
    },
    totalValue: {
        fontFamily: typography.family.bold,
        fontSize: typography.size.xl,
        lineHeight: typography.lineHeight.xl,
        color: colors.primary[500],
    },

    // ── Bottom Actions ─────────────────────────────────────────
    actions: {
        paddingHorizontal: spacing[4],
        paddingTop: spacing[4],
        paddingBottom: spacing[6],
        backgroundColor: colors.surface.primary,
        borderTopWidth: 1,
        borderTopColor: colors.border.light,
        ...shadow.xs,
    },
    primaryBtn: {
        backgroundColor: colors.primary[500],
        height: button.height.md,
        borderRadius: button.radius,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: spacing[3],
    },
    primaryBtnText: {
        fontFamily: typography.family.semiBold,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
        color: colors.text.inverse,
    },
    secondaryBtn: {
        backgroundColor: colors.surface.secondary,
        height: button.height.md,
        borderRadius: button.radius,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: colors.border.medium,
    },
    secondaryBtnText: {
        fontFamily: typography.family.semiBold,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
        color: colors.primary[500],
    },
});