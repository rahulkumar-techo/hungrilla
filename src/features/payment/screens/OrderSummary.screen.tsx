import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { useMemo, useRef } from "react";
import BottomSheet from "@gorhom/bottom-sheet";

import { Button } from "@/components/buttons/Button";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import OrderSummary from "@/features/payment/components/OrderSummary";
import StepHeader from "@/features/payment/components/StepHeader";
import PaymentMethodBottomSheet from "@/features/payment/components/PaymentMethodBottomSheet";
import { usePayment } from "@/features/payment/hooks/usePayment";
import { formatAddress } from "@/features/address/types";
import { theme } from "@/themes";
import AddCouponCard from "@/features/offersAndCupons/components/AddCoupon";
import KeyboardResponsiveContainer from "@/components/layout/KeyboardResponsiveContainer";
import { useDeviceType } from "@/hooks/useDeviceType";

export default function OrderSummaryScreen() {
    const router = useRouter();
    const sheetRef = useRef<BottomSheet>(null);

    const {
        items,
        address,
        subtotal,
        deliveryFee,
        total,
        totalItems,
        discount,
        couponCode,
        isValidatingCoupon,
        applyCoupon,
        removeCoupon,
        method,
        setMethod,
        card,
        isSubmitting,
        handlePlaceOrder,
        bill,
        isCalculatingBill,
        availablePaymentMethods,
    } = usePayment();

    const cardTrailingText = useMemo(() => {
        return card.number
            ? `•••• ${card.number.replace(/\D/g, "").slice(-4)}`
            : "Add Card";
    }, [card.number]);

    const selectedPaymentLabel = useMemo(() => {
        if (method === "UPI") return "UPI";
        if (method === "COD") return "Cash on Delivery";
        if (method === "Card") {
            return card.number
                ? `Card •••• ${card.number.replace(/\D/g, "").slice(-4)}`
                : "Credit / Debit Card";
        }
        return "Select Payment Method";
    }, [method, card.number]);

    const selectedPaymentIcon = useMemo(() => {
        if (method === "UPI") return "phone-portrait-outline";
        if (method === "COD") return "cash-outline";
        return "card-outline";
    }, [method]);

    const { isTablet, isDesktop } = useDeviceType();
    const isWide = isTablet || isDesktop;

    if (items.length === 0) {
        return (
            <Screen>
                <ScreenHeader title="Order Summary" />
                <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>Your cart is empty.</Text>
                    <Button title="Go to Cart" onPress={() => router.push("/(tabs)/cart" as any)} />
                </View>
            </Screen>
        );
    }

    if (!address) {
        return (
            <Screen safeArea={["bottom", "top"]}>
                <ScreenHeader title="Order Summary" />
                <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>Please select a delivery address to continue.</Text>
                    <Button title="Choose Address" onPress={() => router.push("/addresses?select=true")} />
                </View>
            </Screen>
        );
    }

    return (
        <Screen
            safeArea={["bottom", "top"]}
            overlay={
                <PaymentMethodBottomSheet
                    ref={sheetRef}
                    selectedMethod={method}
                    onSelectMethod={setMethod}
                    cardTrailingText={cardTrailingText}
                    availablePaymentMethods={availablePaymentMethods}
                />
            }
        >
            <ScreenHeader title="Order Summary" />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={[
                    styles.content,
                    isWide && styles.tabletContent,
                ]}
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
                        appliedCode={couponCode}
                        appliedDiscount={discount}
                        subtotal={subtotal}
                        restaurantId={items[0]?.restaurantId}
                        onApply={applyCoupon}
                        onRemove={removeCoupon}
                        isLoading={isValidatingCoupon}
                    />
                </KeyboardResponsiveContainer>
                <OrderSummary
                    items={items}
                    deliveryFee={deliveryFee}
                    total={total}
                    discount={discount}
                    couponCode={couponCode}
                    bill={bill}
                    isCalculating={isCalculatingBill}
                />

                <View style={styles.spacer} />
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
                <View style={[styles.footerInner, isWide && styles.tabletFooterInner]}>
                    {/* Payment method trigger */}
                    <Pressable
                        style={styles.paymentSelector}
                        onPress={() => sheetRef.current?.snapToIndex(0)}
                    >
                        <View style={styles.paymentSelectorLeft}>
                            <View style={styles.paymentSelectorIconWrap}>
                                <Ionicons
                                    name={selectedPaymentIcon}
                                    size={18}
                                    color={theme.colors.primary[500]}
                                />
                            </View>
                            <View style={styles.paymentSelectorTexts}>
                                <Text style={styles.paymentSelectorSub}>PAY USING</Text>
                                <Text style={styles.paymentSelectorTitle} numberOfLines={1}>
                                    {selectedPaymentLabel}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.paymentSelectorRight}>
                            <Text style={styles.changeText}>Change</Text>
                            <Ionicons
                                name="chevron-up"
                                size={18}
                                color={theme.colors.primary[500]}
                            />
                        </View>
                    </Pressable>

                    <View style={styles.footerRow}>
                        <Text style={styles.footerLabel}>
                            {totalItems} item{totalItems > 1 ? "s" : ""}
                        </Text>
                        <Text style={styles.footerTotal}>₹{total.toFixed(2)}</Text>
                    </View>
                    <Button
                        title={isSubmitting ? "Placing Order..." : "Place Order"}
                        size="lg"
                        loading={isSubmitting}
                        disabled={isSubmitting}
                        onPress={handlePlaceOrder}
                    />
                </View>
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
    tabletContent: {
        maxWidth: 640,
        width: "100%",
        alignSelf: "center",
    },
    footer: {
        padding: theme.spacing[5],
        borderTopWidth: 1,
        borderTopColor: theme.colors.border.light,
        backgroundColor: theme.colors.surface.primary,
    },
    footerInner: {
        width: "100%",
    },
    tabletFooterInner: {
        maxWidth: 640,
        alignSelf: "center",
    },
    paymentSelector: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: theme.colors.background.secondary ?? theme.colors.surface.secondary,
        paddingVertical: theme.spacing[3],
        paddingHorizontal: theme.spacing[4],
        borderRadius: theme.radius.lg,
        borderWidth: 1,
        borderColor: theme.colors.border.light,
        marginBottom: theme.spacing[4],
    },
    paymentSelectorLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[3],
        flex: 1,
    },
    paymentSelectorIconWrap: {
        width: 36,
        height: 36,
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.primary[50],
        alignItems: "center",
        justifyContent: "center",
    },
    paymentSelectorTexts: {
        flex: 1,
    },
    paymentSelectorSub: {
        fontFamily: theme.typography.family.semiBold,
        fontSize: 10,
        color: theme.colors.text.tertiary,
        letterSpacing: 0.5,
        textTransform: "uppercase",
    },
    paymentSelectorTitle: {
        fontFamily: theme.typography.family.semiBold,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.primary,
        marginTop: 1,
    },
    paymentSelectorRight: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[1],
    },
    changeText: {
        fontFamily: theme.typography.family.semiBold,
        fontSize: theme.typography.size.xs,
        color: theme.colors.primary[500],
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