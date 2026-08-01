import React from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { theme } from "@/themes";

type Props = {
    onEnablePress: () => void;
    onSkipPress?: () => void;
};

export default function NotificationPermissionCard({
    onEnablePress,
    onSkipPress,
}: Props) {
    return (
        <View style={styles.screen}>
            <View style={styles.container}>
                <View style={styles.iconContainer}>
                    <Ionicons
                        name="notifications"
                        size={42}
                        color={theme.colors.primary[500]}
                    />
                </View>

                <Text style={styles.title}>
                    Stay Updated
                </Text>

                <Text style={styles.description}>
                    Get notified about order confirmations,
                    preparation updates, delivery status,
                    exclusive offers, and more.
                </Text>

                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={onEnablePress}
                    activeOpacity={0.85}
                >
                    <Ionicons
                        name="notifications-outline"
                        size={20}
                        color="#FFF"
                    />

                    <Text style={styles.primaryText}>
                        Enable Notifications
                    </Text>
                </TouchableOpacity>

                {onSkipPress && (
                    <TouchableOpacity
                        onPress={onSkipPress}
                        style={styles.secondaryButton}
                    >
                        <Text style={styles.secondaryText}>
                            Maybe Later
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    // Fills whatever parent renders this (typically the full screen when
    // used as a gate in index.tsx) and centers the card both vertically
    // and horizontally.
    screen: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    container: {
        width: "100%",
        paddingHorizontal: 28,
        alignItems: "center",
    },

    iconContainer: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: theme.colors.primary[50],
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 24,
    },

    title: {
        fontSize: 24,
        fontFamily: "Inter-ExtraBold",
        color: theme.colors.text.primary,
        marginBottom: 12,
        textAlign: "center",
    },

    description: {
        fontSize: 15,
        lineHeight: 22,
        color: theme.colors.text.secondary,
        textAlign: "center",
        marginBottom: 32,
    },

    primaryButton: {
        width: "100%",
        height: 54,
        borderRadius: 14,
        backgroundColor: theme.colors.primary[500],
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
    },

    primaryText: {
        color: "#FFF",
        fontSize: 16,
        fontFamily: "Inter-SemiBold",
    },

    secondaryButton: {
        marginTop: 18,
    },

    secondaryText: {
        fontSize: 15,
        color: theme.colors.text.secondary,
        fontFamily: "Inter-Medium",
    },
});