// src/features/payment/components/PaymentMethodBottomSheet.tsx
import React, { forwardRef, useCallback, useMemo } from "react";
import { Alert, StyleSheet, Text, View, Pressable } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import BottomSheet, {
    BottomSheetBackdrop,
    BottomSheetBackdropProps,
    BottomSheetScrollView,
} from "@gorhom/bottom-sheet";

import MethodRow from "@/features/payment/components/payment-method/MethodDrow";
import { theme } from "@/themes";
import type { PaymentMethod } from "@/store/order.store";
import type { PaymentOption } from "@/apis/payments.api";

export interface PaymentMethodBottomSheetProps {
    selectedMethod: PaymentMethod;
    onSelectMethod: (method: PaymentMethod) => void;
    cardTrailingText?: string;
    onClose?: () => void;
    availablePaymentMethods?: PaymentOption[];
}

const DEFAULT_METHODS: PaymentOption[] = [
    {
        id: "upi",
        name: "UPI (Google Pay, PhonePe, Paytm)",
        type: "online",
        isEnabled: false,
        description: "Instant UPI payment via app or QR",
    },
    {
        id: "card",
        name: "Credit / Debit Card",
        type: "online",
        isEnabled: false,
        description: "Visa, Mastercard, RuPay, Maestro",
    },
    {
        id: "netbanking",
        name: "Net Banking",
        type: "online",
        isEnabled: false,
        description: "All major Indian banks supported",
    },
    {
        id: "cod",
        name: "Cash on Delivery (COD)",
        type: "offline",
        isEnabled: true,
        description: "Pay with cash at your doorstep",
    },
];

const getMethodIcon = (id: string): React.ComponentProps<typeof Ionicons>["name"] => {
    switch (id.toLowerCase()) {
        case "upi":
            return "phone-portrait-outline";
        case "card":
            return "card-outline";
        case "cod":
            return "cash-outline";
        case "netbanking":
            return "business-outline";
        default:
            return "wallet-outline";
    }
};

const mapApiIdToPaymentMethod = (id: string): PaymentMethod => {
    switch (id.toLowerCase()) {
        case "card":
            return "Card";
        case "cod":
            return "COD";
        case "upi":
        default:
            return "UPI";
    }
};

const isMethodSelected = (id: string, selectedMethod: PaymentMethod): boolean => {
    const mapped = mapApiIdToPaymentMethod(id);
    return mapped === selectedMethod;
};

const PaymentMethodBottomSheet = forwardRef<BottomSheet, PaymentMethodBottomSheetProps>(
    function PaymentMethodBottomSheet(
        { selectedMethod, onSelectMethod, cardTrailingText, onClose, availablePaymentMethods },
        ref
    ) {
        const snapPoints = useMemo(() => ["60%"], []);

        const methodsList = useMemo(() => {
            if (availablePaymentMethods && availablePaymentMethods.length > 0) {
                return availablePaymentMethods;
            }
            return DEFAULT_METHODS;
        }, [availablePaymentMethods]);

        const renderBackdrop = useCallback(
            (props: BottomSheetBackdropProps) => (
                <BottomSheetBackdrop
                    {...props}
                    appearsOnIndex={0}
                    disappearsOnIndex={-1}
                    pressBehavior="close"
                />
            ),
            []
        );

        const handleSelect = (item: PaymentOption) => {
            if (!item.isEnabled) {
                Alert.alert(
                    "Payment Method Unavailable",
                    `${item.name} is currently disabled. Please select Cash on Delivery or another enabled option.`,
                    [{ text: "OK" }]
                );
                return;
            }

            const mapped = mapApiIdToPaymentMethod(item.id);
            onSelectMethod(mapped);

            if (ref && "current" in ref && ref.current) {
                ref.current.close();
            }
        };

        const handleClose = () => {
            if (ref && "current" in ref && ref.current) {
                ref.current.close();
            }
            onClose?.();
        };

        return (
            <BottomSheet
                ref={ref}
                snapPoints={snapPoints}
                index={-1}
                enablePanDownToClose
                backdropComponent={renderBackdrop}
                handleIndicatorStyle={styles.sheetHandle}
                backgroundStyle={styles.sheetBackground}
                onClose={onClose}
            >
                <BottomSheetScrollView contentContainerStyle={styles.sheetContent}>
                    <View style={styles.sheetHeader}>
                        <Text style={styles.sheetTitle}>Select Payment Method</Text>
                        <Pressable
                            onPress={handleClose}
                            hitSlop={8}
                            style={styles.sheetCloseBtn}
                        >
                            <Ionicons
                                name="close"
                                size={20}
                                color={theme.colors.text.secondary}
                            />
                        </Pressable>
                    </View>

                    {methodsList.map((item) => {
                        const icon = getMethodIcon(item.id);
                        const selected = isMethodSelected(item.id, selectedMethod);
                        const offerText = item.offers?.[0]?.discountText;
                        const trailingText =
                            item.id === "card" && cardTrailingText && cardTrailingText !== "Add Card"
                                ? cardTrailingText
                                : offerText;

                        return (
                            <View key={item.id}>
                                <Text style={styles.sheetSectionTitle}>
                                    {item.type === "online" ? "Online Payment" : "Pay on Delivery"}
                                </Text>
                                <MethodRow
                                    icon={icon}
                                    label={item.name}
                                    description={item.description}
                                    trailingText={trailingText}
                                    selected={selected}
                                    disabled={!item.isEnabled}
                                    onPress={() => handleSelect(item)}
                                />
                            </View>
                        );
                    })}
                </BottomSheetScrollView>
            </BottomSheet>
        );
    }
);

export default PaymentMethodBottomSheet;

const styles = StyleSheet.create({
    sheetHandle: {
        backgroundColor: theme.colors.border.light,
        width: 44,
    },
    sheetBackground: {
        backgroundColor: theme.colors.surface.primary,
        borderTopLeftRadius: theme.radius.xl ?? 24,
        borderTopRightRadius: theme.radius.xl ?? 24,
    },
    sheetContent: {
        paddingHorizontal: theme.spacing[5],
        paddingBottom: theme.spacing[8],
        maxWidth: 640,
        width: "100%",
        alignSelf: "center",
    },
    sheetHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: theme.spacing[2],
        marginBottom: theme.spacing[2],
    },
    sheetTitle: {
        fontFamily: theme.typography.family.bold,
        fontSize: theme.typography.size.base,
        color: theme.colors.text.primary,
    },
    sheetCloseBtn: {
        padding: theme.spacing[1],
    },
    sheetSectionTitle: {
        fontFamily: theme.typography.family.bold,
        fontSize: 10,
        color: theme.colors.text.tertiary,
        textTransform: "uppercase",
        letterSpacing: 0.6,
        marginBottom: theme.spacing[2],
        marginTop: theme.spacing[1],
    },
});
