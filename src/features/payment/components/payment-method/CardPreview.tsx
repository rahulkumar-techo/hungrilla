// src/features/payment/components/CardPreview.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

type CardPreviewProps = {
    holderName: string;
    number: string;
    expiry: string;
};

// "4716 9627 1635 8047" while typing, "•••• •••• •••• ••••" for the rest
function formatNumber(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 16);
    const padded = digits.padEnd(16, "•");
    return padded.match(/.{1,4}/g)?.join("  ") ?? padded;
}

function formatExpiry(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    const mm = digits.slice(0, 2).padEnd(2, "•");
    const yy = digits.slice(2, 4).padEnd(2, "•");
    return `${mm}/${yy}`;
}

export default function CardPreview({ holderName, number, expiry }: CardPreviewProps) {
    return (
        <View style={styles.card}>
            {/* decorative background circles */}
            <View style={styles.circleLarge} />
            <View style={styles.circleSmall} />

            <View style={styles.topRow}>
                <Text style={styles.brand}>VISA</Text>
            </View>

            <Text style={styles.number}>{formatNumber(number)}</Text>

            <View style={styles.bottomRow}>
                <View>
                    <Text style={styles.label}>Card holder name</Text>
                    <Text style={styles.value} numberOfLines={1}>
                        {holderName.trim() ? holderName.toUpperCase() : "YOUR NAME"}
                    </Text>
                </View>

                <View style={styles.bottomRight}>
                    <View>
                        <Text style={styles.label}>Expiry date</Text>
                        <Text style={styles.value}>{formatExpiry(expiry)}</Text>
                    </View>
                    <Ionicons name="hardware-chip-outline" size={26} color="rgba(255,255,255,0.85)" />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 20,
        backgroundColor: "#4B4F58",
        padding: theme.spacing[5],
        height: 190,
        justifyContent: "space-between",
        overflow: "hidden",
        backfaceVisibility: "hidden",
    },
    circleLarge: {
        position: "absolute",
        width: 220,
        height: 220,
        borderRadius: 110,
        backgroundColor: "rgba(255,255,255,0.05)",
        top: -60,
        left: -40,
    },
    circleSmall: {
        position: "absolute",
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: "rgba(255,255,255,0.04)",
        bottom: -50,
        left: 60,
    },
    topRow: {
        flexDirection: "row",
        justifyContent: "flex-end",
    },
    brand: {
        fontFamily: theme.typography.family.bold,
        fontSize: theme.typography.size.lg,
        fontStyle: "italic",
        color: "#fff",
    },
    number: {
        fontFamily: theme.typography.family.medium,
        fontSize: 20,
        letterSpacing: 1,
        color: "#fff",
    },
    bottomRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
    },
    bottomRight: {
        flexDirection: "row",
        alignItems: "flex-end",
        gap: theme.spacing[3],
    },
    label: {
        fontFamily: theme.typography.family.regular,
        fontSize: 10,
        color: "rgba(255,255,255,0.6)",
        marginBottom: 2,
    },
    value: {
        fontFamily: theme.typography.family.medium,
        fontSize: theme.typography.size.sm,
        color: "#fff",
        maxWidth: 160,
    },
});