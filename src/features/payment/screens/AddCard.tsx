// src/app/add-card.tsx
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";

import { Button } from "@/components/buttons/Button";
import TextField from "@/components/form/TextField";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import CardPreview from "../components/payment-method/CardPreview";
import { usePayment } from "@/features/payment/hooks/usePayment";
import { theme } from "@/themes";

// 1234123412341234 -> "1234 1234 1234 1234"
function formatCardNumberInput(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    return digits.match(/.{1,4}/g)?.join(" ") ?? digits;
}

// 1225 -> "12/25"
function formatExpiryInput(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function AddCardScreen() {
    const router = useRouter();
    const { card, updateCard, cardErrors, setMethod } = usePayment();

    const handleAddCard = () => {
        setMethod("Card");
        router.back();
    };

    return (
        <Screen keyboard safeArea={["bottom","top"]}>
            <ScreenHeader title="Add Card" />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <CardPreview
                    holderName={card.holderName}
                    number={card.number}
                    expiry={card.expiry}
                />

                <View style={styles.form}>
                    <TextField
                        label="Card Holder Name"
                        placeholder="Jennifer Aaker"
                        value={card.holderName}
                        onChangeText={(v) => updateCard("holderName", v)}
                        error={cardErrors.holderName}
                        autoCapitalize="words"
                    />

                    <TextField
                        label="Card Number"
                        placeholder="4716 9627 1635 8047"
                        value={card.number}
                        onChangeText={(v) => updateCard("number", formatCardNumberInput(v))}
                        error={cardErrors.number}
                        keyboardType="number-pad"
                        maxLength={19}
                    />

                    <View style={styles.row}>
                        <View style={styles.half}>
                            <TextField
                                label="Expiry Date"
                                placeholder="02/30"
                                value={card.expiry}
                                onChangeText={(v) => updateCard("expiry", formatExpiryInput(v))}
                                error={cardErrors.expiry}
                                keyboardType="number-pad"
                                maxLength={5}
                            />
                        </View>
                        <View style={styles.half}>
                            <TextField
                                label="CVV"
                                placeholder="000"
                                value={card.cvv}
                                onChangeText={(v) => updateCard("cvv", v.replace(/\D/g, "").slice(0, 4))}
                                error={cardErrors.cvv}
                                keyboardType="number-pad"
                                maxLength={4}
                                secureTextEntry
                            />
                        </View>
                    </View>

                </View>
            </ScrollView>

            <View style={styles.footer}>
                <Button title="Add Card" size="lg" onPress={handleAddCard} />
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    scroll: {
        flex: 1,
    },
    content: {
        padding: theme.spacing[5],
    },
    form: {
        marginTop: theme.spacing[5],
        gap: theme.spacing[4],
    },
    row: {
        flexDirection: "row",
        gap: theme.spacing[3],
    },
    half: {
        flex: 1,
    },
    saveRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[2],
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 5,
        borderWidth: 1.5,
        borderColor: theme.colors.border.light,
        alignItems: "center",
        justifyContent: "center",
    },
    checkboxChecked: {
        backgroundColor: theme.colors.primary[500],
        borderColor: theme.colors.primary[500],
    },
    saveText: {
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.primary,
    },
    footer: {
        padding: theme.spacing[5],
        borderTopWidth: 1,
        borderTopColor: theme.colors.border.light,
        backgroundColor: theme.colors.surface.primary,
    },
});