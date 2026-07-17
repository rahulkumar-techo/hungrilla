import React from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from "react-native";
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withDelay,
    withTiming,
    Easing,
} from "react-native-reanimated";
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

// ─── Animated Checkmark Component ─────────────────────────────
function AnimatedCheckmark() {
    const scale = useSharedValue(0);
    const opacity = useSharedValue(0);

    React.useEffect(() => {
        scale.value = withDelay(200, withSpring(1, { damping: 12, stiffness: 100 }));
        opacity.value = withDelay(200, withTiming(1, { duration: 400 }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const circleStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    return (
        <Animated.View style={[styles.checkContainer, circleStyle]}>
            <View style={styles.checkCircle}>
                <Text style={styles.checkMark}>✓</Text>
            </View>
        </Animated.View>
    );
}

// ─── Props ──────────────────────────────────────────────────────
type OrderConfirmedCardProps = {
    onTrackOrder?: () => void;
    onBackHome?: () => void;
};

// ─── Main Component ─────────────────────────────────────────────
export default function OrderConfirmedCard({
    onTrackOrder,
    onBackHome,
}: OrderConfirmedCardProps) {
    const router = useRouter();
    const translateY = useSharedValue(50);
    const opacity = useSharedValue(0);

    React.useEffect(() => {
        translateY.value = withTiming(0, {
            duration: 600,
            easing: Easing.out(Easing.cubic),
        });
        opacity.value = withTiming(1, { duration: 600 });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleTrackOrder = onTrackOrder ?? (() => router.push("/orders/trackOrder"));
    const handleBackHome = onBackHome ?? (() => router.replace("/home"));

    const containerStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
        opacity: opacity.value,
    }));

    // ─── Sub-components ─────────────────────────────────────────
    const renderHeader = () => (
        <View style={styles.headerSection}>
            <AnimatedCheckmark />
            <Text style={styles.title}>Order Confirmed!</Text>
            <Text style={styles.subtitle}>
                Your order has been sent to Burger Hub.
            </Text>
        </View>
    );

    const renderOrderInfo = () => (
        <View style={[styles.card, styles.orderInfoCard]}>
            <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Order ID</Text>
                <Text style={styles.infoValue}>#HG-23456</Text>
            </View>
            <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Restaurant</Text>
                <Text style={styles.infoValue}>Burger House</Text>
            </View>
            <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>ETA</Text>
                <Text style={styles.infoValue}>28–35 min</Text>
            </View>
            <View style={styles.statusRow}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>Preparing</Text>
            </View>
        </View>
    );

    const renderOrderDetails = () => (
        <View style={[styles.card, styles.detailsCard]}>
            <Text style={styles.detailsTitle}>Order Details</Text>
            <View style={styles.divider} />

            <View style={styles.itemRow}>
                <Text style={styles.itemName}>Burger ×2</Text>
                <Text style={styles.itemPrice}>₹320</Text>
            </View>
            <View style={styles.itemRow}>
                <Text style={styles.itemName}>Fries ×1</Text>
                <Text style={styles.itemPrice}>₹120</Text>
            </View>
            <View style={styles.itemRow}>
                <Text style={styles.itemName}>Coke ×2</Text>
                <Text style={styles.itemPrice}>₹80</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.itemRow}>
                <Text style={styles.itemName}>Delivery</Text>
                <Text style={styles.itemPrice}>₹40</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>₹560</Text>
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
        <Animated.View style={[styles.container, containerStyle]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {renderHeader()}
                {renderOrderInfo()}
                {renderOrderDetails()}
            </ScrollView>
            {renderActions()}
        </Animated.View>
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
    statusText: {
        fontFamily: typography.family.medium,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.sm,
        color: colors.success[600],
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