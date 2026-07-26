// src/features/payment/components/AddCouponCard.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useState } from "react";
import {
    Animated,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { theme } from "@/themes";

type AddCouponCardProps = {
    /**
     * Validate / apply a coupon code. Return the discount amount (> 0) on
     * success, or throw / return 0 to indicate an invalid code.
     */
    onApply?: (code: string) => Promise<number> | number;
    onRemove?: () => void;
};

export default function AddCouponCard({ onApply, onRemove }: AddCouponCardProps) {
    const [expanded, setExpanded] = useState(false);
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [applied, setApplied] = useState<{ code: string; discount: number } | null>(
        null
    );

    const [rotation] = useState(new Animated.Value(0));

    const toggleExpanded = (next: boolean) => {
        setExpanded(next);
        Animated.timing(rotation, {
            toValue: next ? 1 : 0,
            duration: 200,
            useNativeDriver: true,
        }).start();
    };

    const handleHeaderPress = () => {
        if (applied) return; // already applied, nothing to expand
        toggleExpanded(!expanded);
        setError(null);
    };

    const handleApply = async () => {
        const trimmed = code.trim();
        if (!trimmed) {
            setError("Enter a coupon code");
            return;
        }

        setError(null);
        setLoading(true);
        try {
            const discount = onApply ? await onApply(trimmed) : 0;
            if (!discount || discount <= 0) {
                setError("This coupon isn't valid");
                return;
            }
            setApplied({ code: trimmed.toUpperCase(), discount });
            toggleExpanded(false);
        } catch {
            setError("This coupon isn't valid");
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = () => {
        setApplied(null);
        setCode("");
        onRemove?.();
    };

    const chevronRotate = rotation.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "180deg"],
    });

    return (
        <View style={styles.couponCard}>
            <Pressable style={styles.couponHeader} onPress={handleHeaderPress}>
                <View style={styles.couponLeft}>
                    <View
                        style={[
                            styles.couponIcon,
                            applied && styles.couponIconSuccess,
                        ]}
                    >
                        <Ionicons
                            name={applied ? "checkmark-circle" : "pricetag"}
                            size={18}
                            color={
                                applied ? "#16A34A" : theme.colors.primary[500]
                            }
                        />
                    </View>
                    <View>
                        <Text style={styles.couponTitle}>
                            {applied ? applied.code : "Apply Coupon"}
                        </Text>
                        <Text style={styles.couponSubtitle}>
                            {applied
                                ? `You saved ₹${applied.discount.toFixed(2)}`
                                : "Have a code? Add it here"}
                        </Text>
                    </View>
                </View>

                {applied ? (
                    <Pressable
                        hitSlop={8}
                        onPress={handleRemove}
                        accessibilityRole="button"
                        accessibilityLabel="Remove coupon"
                    >
                        <Text style={styles.removeText}>Remove</Text>
                    </Pressable>
                ) : (
                    <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
                        <Ionicons
                            name="chevron-down"
                            size={20}
                            color={theme.colors.text.tertiary}
                        />
                    </Animated.View>
                )}
            </Pressable>

            {expanded && !applied && (
               

                <View style={styles.couponBody}>
                    <TextInput
                        value={code}
                        onChangeText={(text) => {
                            setCode(text);
                            if (error) setError(null);
                        }}
                        
                        placeholder="Service unavailable"
                        placeholderTextColor={theme.colors.text.tertiary}
                        autoCapitalize="characters"
                        autoCorrect={false}
                        style={[styles.input, error && styles.inputError]}
                        // editable={!loading}
                        editable={false}
                        onSubmitEditing={handleApply}
                        returnKeyType="done"
                    />

                    {error && (
                        <View style={styles.errorRow}>
                            <Ionicons name="alert-circle" size={14} color="#DC2626" />
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )}

                    <Pressable
                        style={[styles.applyButton, loading && styles.applyButtonDisabled]}
                        onPress={handleApply}
                        // remove hardCoded
                        disabled={true}
                    >
                        <Text style={styles.applyButtonText}>
                            {loading ? "Applying..." : "Apply"}
                        </Text>
                    </Pressable>
                </View>

            )}
        </View>
    );
}

const styles = StyleSheet.create({
    couponCard: {
        backgroundColor: theme.colors.surface.primary,
        borderRadius: theme.radius.lg,
        borderWidth: 1,
        borderColor: theme.colors.border.light,
        overflow: "hidden",
        marginBottom:theme.spacing[2]
    },
    couponHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: theme.spacing[4],
    },
    couponLeft: {
        flexDirection: "row",
        alignItems: "center",
        flexShrink: 1,
    },
    couponIcon: {
        width: 36,
        height: 36,
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.primary[50],
        justifyContent: "center",
        alignItems: "center",
        marginRight: theme.spacing[3],
    },
    couponIconSuccess: {
        backgroundColor: "#DCFCE7",
    },
    couponTitle: {
        fontFamily: theme.typography.family.semiBold,
        fontSize: theme.typography.size.md,
        color: theme.colors.text.primary,
    },
    couponSubtitle: {
        marginTop: 2,
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.secondary,
    },
    removeText: {
        fontFamily: theme.typography.family.medium,
        fontSize: theme.typography.size.sm,
        color: "#DC2626",
    },
    couponBody: {
        paddingHorizontal: theme.spacing[4],
        paddingBottom: theme.spacing[4],
    },
    input: {
        borderWidth: 1,
        borderColor: theme.colors.border.light,
        borderRadius: theme.radius.md,
        paddingHorizontal: theme.spacing[4],
        paddingVertical: 12,
        marginBottom: theme.spacing[3],
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.primary,
    },
    inputError: {
        borderColor: "#DC2626",
    },
    errorRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: -theme.spacing[2],
        marginBottom: theme.spacing[3],
    },
    errorText: {
        marginLeft: 6,
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.sm,
        color: "#DC2626",
    },
    applyButton: {
        backgroundColor: theme.colors.primary[500],
        borderRadius: theme.radius.md,
        paddingVertical: 12,
        alignItems: "center",
    },
    applyButtonDisabled: {
        opacity: 0.6,
    },
    applyButtonText: {
        fontFamily: theme.typography.family.semiBold,
        fontSize: theme.typography.size.sm,
        color: theme.colors.surface.primary,
    },
    success: {
        marginTop: theme.spacing[3],
        flexDirection: "row",
        alignItems: "center",
    },
    successText: {
        marginLeft: 8,
        color: "#16A34A",
        fontFamily: theme.typography.family.medium,
    },
});