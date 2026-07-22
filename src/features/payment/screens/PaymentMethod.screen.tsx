// src/app/payment-method.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";

import { Button } from "@/components/buttons/Button";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import MethodRow from "@/features/payment/components/payment-method/MethodDrow";
import StepHeader from "@/features/payment/components/StepHeader";
import { usePayment } from "@/features/payment/hooks/usePayment";
import { theme } from "@/themes";

export default function PaymentMethodScreen() {
    const router = useRouter();

    const {
        items,
        address,
        total,
        totalItems,
        method,
        setMethod,
        card,
        isProcessingPayment,
        isPlacingOrder,
        isSubmitting,
        handlePlaceOrder,
    } = usePayment();

    if (items.length === 0 || !address) return null;

    const buttonLabel = isProcessingPayment
        ? "Processing payment..."
        : isPlacingOrder
            ? "Placing order..."
            : method === "Cash" || method === "COD"
                ? "Place Order"
                : "Confirm Payment";

    // Masked trailing text for the card row once a card number has been entered
    const cardTrailingText = card.number
        ? `•••• ${card.number.replace(/\D/g, "").slice(-4)}`
        : "Add Card";

        // check PaymentCard exisis or not ,if not then add Card detaisl 

        if(method ==="Card" && !card.number){
            router.push("/payment/add-card");
        }

    return (
        <Screen>
            <ScreenHeader title="Payment Methods" />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <StepHeader step={2} title="Payment Method" />

                <Text style={styles.sectionTitle}>Cash</Text>
                <MethodRow
                    icon="cash-outline"
                    label="Cash"
                    selected={method === "Cash"}
                    onPress={() => setMethod("Cash")}
                />

                <Text style={styles.sectionTitle}>Credit & Debit Card</Text>
                <MethodRow
                    icon="card-outline"
                    label={card.number ? "Card" : "Add Card"}
                    trailingText={cardTrailingText}
                    selected={method === "Card"}
                    onPress={() => setMethod("Card")}
                />

                <Text style={styles.sectionTitle}>More Payment Options</Text>
                <MethodRow
                    icon="logo-paypal"
                    label="Paypal"
                    selected={method === "Paypal"}
                    onPress={() => setMethod("Paypal")}
                />
                <MethodRow
                    icon="logo-apple"
                    label="Apple Pay"
                    selected={method === "Apple Pay"}
                    onPress={() => setMethod("Apple Pay")}
                />
                <MethodRow
                    icon="logo-google"
                    label="Google Pay"
                    selected={method === "Google Pay"}
                    onPress={() => setMethod("Google Pay")}
                />

                <View style={styles.backRow}>
                    <Pressable
                        onPress={() => router.back()}
                        style={({ pressed }) => [
                            styles.backButton,
                            { opacity: pressed ? 0.7 : 1 },
                        ]}
                    >
                        <Ionicons
                            name="chevron-back"
                            size={20}
                            color={theme.colors.text.secondary}
                        />
                        <Text style={styles.backText}>Back</Text>
                    </Pressable>
                </View>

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
                    title={buttonLabel}
                    size="lg"
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    onPress={handlePlaceOrder}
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
    sectionTitle: {
        fontFamily: theme.typography.family.bold,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.primary,
        marginBottom: theme.spacing[2],
        marginTop: theme.spacing[3],
    },
    backRow: {
        marginTop: theme.spacing[4],
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: theme.spacing[1],
    },
    backText: {
        fontFamily: theme.typography.family.medium,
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