import React, { useCallback, useMemo } from "react";
import {
    SectionList,
    StyleSheet,
    Text,
    View,
    // Vibration,
    Pressable,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import {
    PROFILE_MENU,
    type ProfileMenuItem,
    type ProfileMenuSection,
} from "@/features/profile/constants/profile-menu";
import { theme } from "@/themes";
import UserProfile from "@/features/profile/components/UserProfile";
import { useUserStore } from "@/store/user.store";
import { useLogout } from "@/features/auth";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";

import { ROUTES } from "@/constant/routes";

const AnimatedSectionList = Animated.createAnimatedComponent(SectionList);
const TAB_BAR_HEIGHT = 64;

export default function Profile() {
    const profile = useUserStore((state) => state.user);
    const loggedoutMutation = useLogout();
    const onHideOnScroll = useHideOnScroll();
    const { bottom: safeBottom } = useSafeAreaInsets();

    const handleLoggedOut = useCallback(async () => {
        try {
            await loggedoutMutation.mutateAsync();
            router.replace(ROUTES.AUTH.LOGIN);
        } catch (error) {
            console.error("Logout failed:", error);
        }
    }, [loggedoutMutation]);

    const renderItemSeparator = useCallback(() => (
        <View style={styles.inlineDivider} />
    ), []);

    const renderItem = useCallback(({ item }: { item: ProfileMenuItem }) => {
        return (
            <Pressable
                onPress={() => {
                    // Vibration.vibrate(40);
                    if (item.onPress) {
                        item.onPress();
                    } else {
                        router.push(item.route as any);
                    }
                }}
                style={({ pressed }) => [styles.rowContainer, pressed && styles.pressedRow]}
            >
                <View style={styles.rowLeft}>
                    <View style={styles.iconCircle}>
                        <Ionicons name={(item.icon as any) || "person-outline"} size={20} color={theme.colors.text.primary} />
                    </View>
                    <Text style={styles.rowTitle}>{item.title}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#A1A1AA" />
            </Pressable>
        );
    }, []);

    const renderSectionHeader = useCallback(
        ({ section }: { section: ProfileMenuSection }) => {
            if (!section.title || section.title === "General") return <View style={styles.sectionSpacing} />;
            return <Text style={styles.sectionTitle}>{section.title}</Text>;
        },
        []
    );

    const renderListFooter = useCallback(() => (
        <View style={styles.footerContainer}>
            <Text style={styles.sectionTitle}>Account Actions</Text>
            <Pressable
                onPress={handleLoggedOut}
                style={({ pressed }) => [styles.rowContainer, pressed && styles.pressedRow]}
            >
                <View style={styles.rowLeft}>
                    <View style={[styles.iconCircle, styles.logoutIconCircle]}>
                        <Ionicons name="log-out-outline" size={20} color={theme.colors.danger[500] || "#EF4444"} />
                    </View>
                    <Text style={[styles.rowTitle, styles.logoutText]}>Log Out</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#A1A1AA" />
            </Pressable>
        </View>
    ), [handleLoggedOut]);

    const bottomPadding = useMemo(() => {
        // FIXED: Adjusted dynamic padding parameters to utilize exact configuration index maps cleanly
        return Math.max(safeBottom, 8) + TAB_BAR_HEIGHT + (theme.spacing[4] || 16);
    }, [safeBottom]);

    return (
        <Screen style={styles.screen}>
            <AnimatedSectionList
                sections={PROFILE_MENU as any[]}
                onScroll={onHideOnScroll}
                scrollEventThrottle={16}
                ListHeaderComponent={
                    <UserProfile
                        name={profile?.name ?? "Jennifer Aaker"}
                        username={profile?.username ?? ""}
                    />
                }
                ListFooterComponent={renderListFooter}
                ItemSeparatorComponent={renderItemSeparator}
                contentContainerStyle={{ paddingBottom: bottomPadding }}
                keyExtractor={(item: any) => item.id || item.title}
                renderItem={renderItem as any}
                renderSectionHeader={renderSectionHeader as any}
                stickySectionHeadersEnabled={false}
                showsVerticalScrollIndicator={false}
                initialNumToRender={12}
                maxToRenderPerBatch={12}
                removeClippedSubviews
                windowSize={5} // Restricts layout pool generation memory footprints drastically
                updateCellsBatchingPeriod={50}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    screen: {
        backgroundColor: theme.colors.background.primary,
    },
    rowContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 14,
        // FIXED: Patched direct variable calls with accurate bracket notation properties
        paddingHorizontal: theme.spacing[4],
        backgroundColor: theme.colors.background.primary,
    },
    rowLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#F4F4F5",
        justifyContent: "center",
        alignItems: "center",
    },
    logoutIconCircle: {
        backgroundColor: "#FEF2F2",
    },
    rowTitle: {
        fontFamily: theme.typography.family.medium,
        fontSize: 15,
        color: theme.colors.text.primary,
        fontWeight: "500",
    },
    logoutText: {
        color: theme.colors.danger[500] || "#EF4444",
    },
    inlineDivider: {
        height: 1,
        backgroundColor: "#E4E4E7",
        marginLeft: 66,
    },
    sectionTitle: {
        marginBottom: 6,
        marginTop: 18,
        paddingHorizontal: theme.spacing[4],
        fontFamily: theme.typography.family.bold,
        fontSize: 11,
        color: theme.colors.text.secondary,
        textTransform: "uppercase",
        letterSpacing: 1,
    },
    sectionSpacing: {
        height: 12,
    },
    footerContainer: {
        marginTop: 12,
        borderTopWidth: 6,
        borderColor: "#F4F4F5",
        paddingBottom: 24,
    },
    pressedRow: {
        backgroundColor: "#F4F4F5",
    },
});
