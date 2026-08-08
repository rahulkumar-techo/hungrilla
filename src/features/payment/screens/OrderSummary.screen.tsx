// src/app/order-summary.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";

import { Button } from "@/components/buttons/Button";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import OrderSummary from "@/features/payment/components/OrderSummary";
import StepHeader from "@/features/payment/components/StepHeader";
import { usePayment } from "@/features/payment/hooks/usePayment";
import { formatAddress } from "@/features/address/types";
import { theme } from "@/themes";
import AddCouponCard from "@/features/offersAndCupons/components/AddCoupon";
import KeyboardResponsiveContainer from "@/components/layout/KeyboardResponsiveContainer";

export default function OrderSummaryScreen() {
    const router = useRouter();

    const {
        items,
        address,
        deliveryFee,
        total,
        totalItems,
        discount,
        couponCode,
        applyCoupon,
        removeCoupon,
    } = usePayment();

    if (items.length === 0) {
        return (
            <Screen>
                <ScreenHeader title="Order Summary" />
                <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>Your cart is empty.</Text>
                    <Button title="Go to Cart" onPress={() => router.push("/(customer)/(tabs)/cart")} />
                </View>
            </Screen>
        );
    }
    if (!address) {
        return (
            <Screen safeArea={["bottom","top"]}>
                <ScreenHeader title="Order Summary" />
                <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>Please select a delivery address to continue.</Text>
                    <Button title="Choose Address" onPress={() => router.push("/addresses?select=true")} />
                </View>
            </Screen>
        );
    }

    return (
        <Screen safeArea={["bottom","top"]}>
            <ScreenHeader title="Order Summary" />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Delivery address */}
                <Pressable
                    style={styles.addressCard}
                    onPress={() => router.push("/addresses?select=true")}
                >
                    <View style={styles.addressIcon}>
                        <Ionicons
                            name="location"
                            size={20}
                            color={theme.colors.primary[500]}
                        />
                    </View>
                    <View style={styles.addressContent}>
                        <Text style={styles.addressTitle}>
                            Deliver to · {address.label}
                        </Text>
                        <Text style={styles.addressLine} numberOfLines={1}>
                            {formatAddress(address)}
                        </Text>
                    </View>
                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={theme.colors.text.tertiary}
                    />
                </Pressable>

                {/* Order summary */}
                <StepHeader step={1} title="Order Summary" />
                <KeyboardResponsiveContainer>
                    <AddCouponCard
                        onApply={applyCoupon}
                        onRemove={removeCoupon}
                    />
                </KeyboardResponsiveContainer>
                <OrderSummary
                    items={items}
                    deliveryFee={deliveryFee}
                    total={total}
                    discount={discount}
                    couponCode={couponCode}
                />

                <View style={styles.spacer} />
            </ScrollView>



            {/* Footer */}
            <View style={styles.footer}>
                <View style={styles.footerRow}>
                    <Text style={styles.footerLabel}>
                        {totalItems} item{totalItems > 1 ? "s" : ""}
                    </Text>
                    <Text style={styles.footerTotal}>₹{total.toFixed(2)}</Text>
                </View>
                <Button
                    title="Place Order"
                    size="lg"
                    onPress={() => router.push("/payment/payment-method")}
                />
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    scroll: {
        flex: 1,
    },
    content: {
        paddingVertical: theme.spacing[5],
    },
    addressCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: theme.colors.surface.primary,
        borderRadius: theme.radius.lg,
        borderWidth: 1,
        borderColor: theme.colors.border.light,
        padding: theme.spacing[4],
        marginBottom: theme.spacing[5],
    },
    addressIcon: {
        width: 44,
        height: 44,
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.primary[50],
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
    spacer: {
        height: theme.spacing[2],
    },
    footer: {
        padding: theme.spacing[5],
        borderTopWidth: 1,
        borderTopColor: theme.colors.border.light,
        backgroundColor: theme.colors.surface.primary,
    },
    footerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: theme.spacing[3],
    },
    emptyState: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: theme.spacing[6],
        gap: theme.spacing[4],
    },
    emptyText: {
        fontFamily: theme.typography.family.medium,
        fontSize: theme.typography.size.base,
        color: theme.colors.text.secondary,
        textAlign: "center",
    },
    footerLabel: {
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.secondary,
    },
    footerTotal: {
        fontFamily: theme.typography.family.bold,
        fontSize: theme.typography.size.lg,
        color: theme.colors.primary[500],
    },
});