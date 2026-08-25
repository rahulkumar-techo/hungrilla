import React from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { theme } from "@/themes";

type Props = {
    /**
     * Callback invoked when the user taps the primary button to request notification permission.
     */
    onEnablePress: () => void;
    /**
     * Optional callback invoked when the user skips/dismisses the permission prompt.
     */
    onSkipPress?: () => void;
    /**
     * Indicates whether the permission request or token registration is currently in progress.
     * When true, displays a loading spinner and disables interactions to avoid duplicate calls.
     */
    isLoading?: boolean;
};

/**
 * NotificationPermissionCard
 *
 * Full-screen centered card asking the user for notification permissions.
 * Explains value proposition (order tracking, status alerts, offers) before
 * triggering the native system permission dialog.
 */
export default function NotificationPermissionCard({
    onEnablePress,
    onSkipPress,
    isLoading = false,
}: Props) {
    return (
        <View style={styles.screen}>
            <View style={styles.container}>
                {/* Visual Icon Badge */}
                <View style={styles.iconContainer}>
                    <Ionicons
                        name="notifications"
                        size={42}
                        color={theme.colors.primary[500]}
                    />
                </View>

                {/* Heading */}
                <Text style={styles.title}>
                    Stay Updated
                </Text>

                {/* Subtitle / Explanatory Description */}
                <Text style={styles.description}>
                    Get notified about order confirmations,
                    preparation updates, delivery status,
                    exclusive offers, and more.
                </Text>

                {/* Primary Action Button: Triggers Notification Permission Request */}
                <TouchableOpacity
                    style={[
                        styles.primaryButton,
                        isLoading && styles.buttonDisabled,
                    ]}
                    onPress={onEnablePress}
                    disabled={isLoading}
                    activeOpacity={0.85}
                >
                    {isLoading ? (
                        <>
                            <ActivityIndicator size="small" color="#FFF" />
                            <Text style={styles.primaryText}>
                                Enabling...
                            </Text>
                        </>
                    ) : (
                        <>
                            <Ionicons
                                name="notifications-outline"
                                size={20}
                                color="#FFF"
                            />
                            <Text style={styles.primaryText}>
                                Enable Notifications
                            </Text>
                        </>
                    )}
                </TouchableOpacity>

                {/* Secondary Action: Skip / Maybe Later */}
                {onSkipPress && (
                    <TouchableOpacity
                        onPress={onSkipPress}
                        disabled={isLoading}
                        style={[
                            styles.secondaryButton,
                            isLoading && styles.secondaryButtonDisabled,
                        ]}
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

    buttonDisabled: {
        opacity: 0.8,
    },

    primaryText: {
        color: "#FFF",
        fontSize: 16,
        fontFamily: "Inter-SemiBold",
    },

    secondaryButton: {
        marginTop: 18,
    },

    secondaryButtonDisabled: {
        opacity: 0.5,
    },

    secondaryText: {
        fontSize: 15,
        color: theme.colors.text.secondary,
        fontFamily: "Inter-Medium",
    },
});