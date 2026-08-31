// src/features/payment/components/PaymentMethodBottomSheet.tsx
import React, { forwardRef, useCallback, useMemo } from "react";
import { StyleSheet, Text, View, Pressable } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import BottomSheet, {
    BottomSheetBackdrop,
    BottomSheetBackdropProps,
    BottomSheetView,
} from "@gorhom/bottom-sheet";

import MethodRow from "@/features/payment/components/payment-method/MethodDrow";
import { theme } from "@/themes";
import type { PaymentMethod } from "@/store/order.store";

export interface PaymentMethodBottomSheetProps {
    selectedMethod: PaymentMethod;
    onSelectMethod: (method: PaymentMethod) => void;
    cardTrailingText?: string;
    onClose?: () => void;
}

const PaymentMethodBottomSheet = forwardRef<BottomSheet, PaymentMethodBottomSheetProps>(
    function PaymentMethodBottomSheet(
        { selectedMethod, onSelectMethod, cardTrailingText, onClose },
        ref
    ) {
        const snapPoints = useMemo(() => ["55%"], []);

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

        const handleSelect = (method: PaymentMethod) => {
            onSelectMethod(method);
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
                <BottomSheetView style={styles.sheetContent}>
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

                    <Text style={styles.sheetSectionTitle}>UPI</Text>
                    <MethodRow
                        icon="phone-portrait-outline"
                        label="UPI"
                        selected={selectedMethod === "UPI"}
                        onPress={() => handleSelect("UPI")}
                    />

                    <Text style={styles.sheetSectionTitle}>COD</Text>
                    <MethodRow
                        icon="cash-outline"
                        label="Cash on Delivery (COD)"
                        selected={selectedMethod === "COD"}
                        onPress={() => handleSelect("COD")}
                    />

                    <Text style={styles.sheetSectionTitle}>Credit & Debit Card</Text>
                    <MethodRow
                        icon="card-outline"
                        label={cardTrailingText && cardTrailingText !== "Add Card" ? "Card" : "Add Card"}
                        trailingText={cardTrailingText}
                        selected={selectedMethod === "Card"}
                        onPress={() => handleSelect("Card")}
                    />
                </BottomSheetView>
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
        paddingBottom: theme.spacing[6],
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
        fontSize: theme.typography.size.xs,
        color: theme.colors.text.tertiary,
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: theme.spacing[2],
        marginTop: theme.spacing[2],
    },
});
