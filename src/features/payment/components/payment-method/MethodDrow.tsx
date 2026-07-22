// src/features/payment/components/MethodRow.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

type MethodRowProps = {
    icon: React.ComponentProps<typeof Ionicons>["name"];
    label: string;
    /** Selected state — renders a filled radio. Omit for a navigation-style row. */
    selected?: boolean;
    /** Text shown on the right before the chevron, e.g. masked card number. */
    trailingText?: string;
    /** Shows a chevron instead of a radio (navigation row, e.g. "Add Card"). */
    navigational?: boolean;
    onPress: () => void;
};

export default function MethodRow({
    icon,
    label,
    selected,
    trailingText,
    navigational,
    onPress,
}: MethodRowProps) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
        >
            <View style={styles.iconWrap}>
                <Ionicons name={icon} size={18} color={theme.colors.text.secondary} />
            </View>

            <Text style={styles.label}>{label}</Text>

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
                <View style={[styles.radio, selected && styles.radioSelected]}>
                    {selected && <View style={styles.radioDot} />}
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
    iconWrap: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: theme.colors.surface.secondary ?? theme.colors.border.light,
        alignItems: "center",
        justifyContent: "center",
        marginRight: theme.spacing[3],
    },
    label: {
        flex: 1,
        fontFamily: theme.typography.family.medium,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.primary,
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
    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: theme.colors.border.light,
        alignItems: "center",
        justifyContent: "center",
    },
    radioSelected: {
        borderColor: theme.colors.primary[500],
    },
    radioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: theme.colors.primary[500],
    },
});