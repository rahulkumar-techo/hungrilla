import React, { memo } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, Vibration, View } from "react-native";

import { theme } from "@/themes";
import { getItemCount, useCart } from "@/store/cart.store";
import { useAddToCart } from "@/features/cart/hooks/useAddToCart";
import { Menu } from "@/features/menus";

interface AddMenuBtnProps {
    item: Menu;
    available: boolean;
    /**
     * "absolute" (default): overlaps the bottom edge of a parent image.
     * "inline": renders as a normal flex item.
     */
    layout?: "absolute" | "inline";
    /**
     * Whether this item has variants/customizations (size, crust, add-ons).
     */
    isCustomisable?: boolean;
    /**
     * Callback when user taps to customize this item.
     */
    onPressCustomize?: () => void;
}

function AddMenuBtn({
    item,
    available,
    layout = "absolute",
    isCustomisable = false,
    onPressCustomize,
}: AddMenuBtnProps) {
    const { updateQuantity } = useCart();
    const { handleAdd } = useAddToCart();
    const quantity = useCart((s) => getItemCount(s, String(item.id)));

    const wrapStyle = layout === "absolute" ? styles.addBtnWrap : styles.addBtnWrapInline;

    const handleIncrement = () => {
        if (quantity === 0 && isCustomisable && onPressCustomize) {
            onPressCustomize();
            return;
        }

        Vibration.vibrate(40);
        if (quantity === 0) {
            handleAdd({
                id: String(item.id),
                name: item.name,
                price: item.price,
                image: item.image,
                restaurantId: item.restaurantId,
                restaurantName: item.restaurantId || "Restaurant",
            });
        } else {
            updateQuantity(String(item.id), quantity + 1);
        }
    };

    const handleDecrement = () => {
        Vibration.vibrate(40);
        if (quantity > 0) {
            updateQuantity(String(item.id), quantity - 1);
        }
    };

    if (!available) {
        return (
            <View style={wrapStyle}>
                <Pressable
                    style={[styles.addBtn, styles.addBtnDisabled]}
                    disabled
                    accessibilityRole="button"
                    accessibilityLabel="Out of stock"
                >
                    <Text style={[styles.addBtnText, styles.addBtnTextDisabled]}>SOLD OUT</Text>
                </Pressable>
            </View>
        );
    }

    if (quantity === 0) {
        return (
            <View style={wrapStyle}>
                <Pressable
                    style={styles.addBtn}
                    onPress={handleIncrement}
                    accessibilityRole="button"
                    accessibilityLabel={`Add ${item.name} to cart`}
                >
                    <Text style={styles.addBtnText}>ADD</Text>
                    <Ionicons name="add" size={16} color={theme.colors.primary[500]} style={styles.addPlus} />
                </Pressable>
                {isCustomisable && (
                    <Text style={styles.customisableLabel}>customisable</Text>
                )}
            </View>
        );
    }

    return (
        <View style={wrapStyle}>
            <View style={styles.stepper}>
                <Pressable
                    style={styles.stepBtn}
                    onPress={handleDecrement}
                    accessibilityRole="button"
                    accessibilityLabel="Decrease quantity"
                >
                    <Ionicons name="remove" size={16} color={theme.colors.primary[500]} />
                </Pressable>
                <Text style={styles.stepperQty}>{quantity}</Text>
                <Pressable
                    style={styles.stepBtn}
                    onPress={handleIncrement}
                    accessibilityRole="button"
                    accessibilityLabel="Increase quantity"
                >
                    <Ionicons name="add" size={16} color={theme.colors.primary[500]} />
                </Pressable>
            </View>
            {isCustomisable && (
                <Text style={styles.customisableLabel}>customised</Text>
            )}
        </View>
    );
}

export default memo(AddMenuBtn);

const styles = StyleSheet.create({
    addBtnWrap: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: -16,
        alignItems: "center",
    },
    addBtnWrapInline: {
        alignItems: "center",
    },
    addBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        backgroundColor: theme.colors.white,
        borderWidth: 1,
        borderColor: theme.colors.primary[500],
        borderRadius: 10,
        paddingHorizontal: theme.spacing[4],
        paddingVertical: 8,
        minWidth: 96,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    addBtnDisabled: {
        borderColor: theme.colors.text.disabled ?? "#C7C7C7",
    },
    addBtnText: {
        fontSize: 15,
        fontWeight: "800",
        color: theme.colors.primary[500],
        letterSpacing: 0.3,
    },
    addBtnTextDisabled: {
        color: theme.colors.text.disabled ?? "#C7C7C7",
        fontSize: 12,
    },
    addPlus: {
        marginLeft: 2,
    },
    customisableLabel: {
        fontSize: 10,
        color: theme.colors.text.tertiary,
        marginTop: 2,
        fontFamily: theme.typography.family.regular,
        textAlign: "center",
    },
    stepper: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: theme.colors.white,
        borderWidth: 1,
        borderColor: theme.colors.primary[500],
        borderRadius: 10,
        paddingHorizontal: theme.spacing[2],
        paddingVertical: 4,
        gap: theme.spacing[2],
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    stepBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: theme.colors.primary[50],
    },
    stepperQty: {
        fontSize: 15,
        fontWeight: "800",
        color: theme.colors.primary[500],
        minWidth: 24,
        textAlign: "center",
    },
});