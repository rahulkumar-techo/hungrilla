// src/features/payment/components/payment-method/MethodDrow.tsx
import React from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

export type MethodRowProps = {
    icon: React.ComponentProps<typeof Ionicons>["name"];
    label: string;
    description?: string;
    /** Selected state — renders a filled radio. Omit for a navigation-style row. */
    selected?: boolean;
    /** Text shown on the right before the chevron/radio, e.g. masked card number or offer text. */
    trailingText?: string;
    /** Shows a chevron instead of a radio (navigation row, e.g. "Add Card"). */
    navigational?: boolean;
    disabled?: boolean;
    onPress: () => void;
};

export default function MethodRow({
    icon,
    label,
    description,
    selected,
    trailingText,
    navigational,
    disabled = false,
    onPress,
}: MethodRowProps) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.row,
                selected && styles.rowSelected,
                disabled && styles.rowDisabled,
                { opacity: disabled ? 0.6 : pressed ? 0.75 : 1 },
            ]}
        >
            <View style={[styles.iconWrap, selected && styles.iconWrapSelected]}>
                <Ionicons
                    name={icon}
                    size={18}
                    color={selected ? theme.colors.primary[500] : theme.colors.text.secondary}
                />
            </View>

            <View style={styles.textContainer}>
                <View style={styles.labelRow}>
                    <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
                    {disabled && (
                        <View style={styles.disabledBadge}>
                            <Text style={styles.disabledBadgeText}>Unavailable</Text>
                        </View>
                    )}
                </View>
                {Boolean(description) && (
                    <Text style={styles.description} numberOfLines={1}>
                        {description}
                    </Text>
                )}
            </View>

            {navigational ? (
                <View style={styles.trailing}>
                    {!!trailingText && <Text style={styles.trailingText}>{trailingText}</Text>}
                    <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={theme.colors.text.secondary}
                    />
                </View>
            ) : (
                <View style={styles.trailing}>
                    {!!trailingText && !disabled && (
                        <Text style={styles.offerText}>{trailingText}</Text>
                    )}
                    <View style={[styles.radio, selected && styles.radioSelected, disabled && styles.radioDisabled]}>
                        {selected && !disabled && <View style={styles.radioDot} />}
                    </View>
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: theme.spacing[3],
        paddingHorizontal: theme.spacing[4],
        borderWidth: 1,
        borderColor: theme.colors.border.light,
        borderRadius: 14,
        backgroundColor: theme.colors.surface.primary,
        marginBottom: theme.spacing[3],
    },
    rowSelected: {
        borderColor: theme.colors.primary[500],
        backgroundColor: theme.colors.primary[50] || "#FFF7ED",
    },
    rowDisabled: {
        backgroundColor: theme.colors.background.secondary || "#F9FAFB",
        borderColor: theme.colors.border.light,
    },
    iconWrap: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: theme.colors.surface.secondary ?? theme.colors.border.light,
        alignItems: "center",
        justifyContent: "center",
        marginRight: theme.spacing[3],
    },
    iconWrapSelected: {
        backgroundColor: "#FFEBE5",
    },
    textContainer: {
        flex: 1,
        gap: 2,
    },
    labelRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    label: {
        fontFamily: theme.typography.family.semiBold,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.primary,
    },
    labelSelected: {
        color: theme.colors.primary[600] || theme.colors.primary[500],
    },
    description: {
        fontFamily: theme.typography.family.regular,
        fontSize: 11,
        color: theme.colors.text.secondary,
    },
    disabledBadge: {
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 6,
        paddingVertical: 1,
        borderRadius: 4,
    },
    disabledBadgeText: {
        fontSize: 9,
        fontFamily: theme.typography.family.medium,
        color: "#9CA3AF",
    },
    trailing: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[2],
    },
    trailingText: {
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.secondary,
    },
    offerText: {
        fontFamily: theme.typography.family.bold,
        fontSize: 11,
        color: "#16A34A",
    },
    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: theme.colors.border.medium,
        alignItems: "center",
        justifyContent: "center",
    },
    radioSelected: {
        borderColor: theme.colors.primary[500],
    },
    radioDisabled: {
        borderColor: theme.colors.border.light,
    },
    radioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: theme.colors.primary[500],
    },
});