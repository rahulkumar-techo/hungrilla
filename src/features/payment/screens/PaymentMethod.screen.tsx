// src/app/payment-method.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";

import { Button } from "@/components/buttons/Button";
import Card from "@/components/cards/Card";
import TextField from "@/components/form/TextField";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import PaymentMethodCard from "@/features/payment/components/PaymentMethodCard";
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
        methods,
        method,
        setMethod,
        card,
        updateCard,
        cardErrors,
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
            : method === "COD"
                ? "Place Order"
                : "Pay & Place Order";

    return (
        <Screen>
            <ScreenHeader title="Pay & Place Order" />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <StepHeader step={2} title="Payment Method" />

                {methods.map(({ method: m, subtitle }) => (
                    <PaymentMethodCard
                        key={m}
                        method={m}
                        subtitle={subtitle}
                        selected={method === m}
                        onPress={() => setMethod(m)}
                    />
                ))}

                {method === "Card" && (
                    <Card style={styles.cardForm}>
                        <TextField
                            label="Card Number"
                            placeholder="1234 5678 9012 3456"
                            value={card.number}
                            onChangeText={(v) => updateCard("number", v)}
                            error={cardErrors.number}
                            keyboardType="number-pad"
                            maxLength={19}
                        />
                        <View style={styles.cardRow}>
                            <View style={styles.cardHalf}>
                                <TextField
                                    label="Expiry"
                                    placeholder="MM/YY"
                                    value={card.expiry}
                                    onChangeText={(v) => updateCard("expiry", v)}
                                    error={cardErrors.expiry}
                                    keyboardType="number-pad"
                                    maxLength={5}
                                />
                            </View>
                            <View style={styles.cardHalf}>
                                <TextField
                                    label="CVV"
                                    placeholder="123"
                                    value={card.cvv}
                                    onChangeText={(v) => updateCard("cvv", v)}
                                    error={cardErrors.cvv}
                                    keyboardType="number-pad"
                                    maxLength={4}
                                    secureTextEntry
                                />
                            </View>
                        </View>
                    </Card>
                )}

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
    cardForm: {
        marginBottom: theme.spacing[5],
    },
    cardRow: {
        flexDirection: "row",
        gap: theme.spacing[3],
    },
    cardHalf: {
        flex: 1,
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