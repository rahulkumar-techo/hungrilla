import { useCallback } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import {
    SectionList,
    StyleSheet,
    Text,
    View,
    type SectionListRenderItem,
} from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import ProfileItemCard from "@/features/profile/components/ProfileItemCard";
import {
    PROFILE_MENU,
    type ProfileMenuItem,
    type ProfileMenuSection,
} from "@/features/profile/constants/profile-menu";
import { theme } from "@/themes";
import UserProfile from "@/features/profile/components/UserProfile";
import Container from "@/components/layout/Container";
import { useUserStore } from "@/store/user.store";
import { useLogout } from "@/features/auth";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";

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
            router.replace("/(auth)/login");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    }, [loggedoutMutation]);

    const renderItem: SectionListRenderItem<
        ProfileMenuItem,
        ProfileMenuSection
    > = useCallback(
        ({ item }) => (
            <ProfileItemCard
                title={item.title}
                icon={
                    <Ionicons
                        name={item.icon}
                        size={22}
                        color={theme.colors.primary[500]}
                    />
                }
                onPress={() => {
                    if (item.onPress) {
                        item.onPress();
                    } else {
                        router.push(item.route);
                    }
                }}
            />
        ),
        []
    );

    const renderSectionHeader = useCallback(
        ({ section }: { section: ProfileMenuSection }) => (
            <Text style={styles.sectionTitle}>{section.title}</Text>
        ),
        []
    );

    const renderSectionFooter = useCallback(
        () => <View style={styles.sectionSpacing} />,
        []
    );

    const renderListFooter = useCallback(() => (
        <View style={styles.footerContainer}>
            <Text style={styles.sectionTitle}>Action</Text>
            <ProfileItemCard
                title="Log Out"
                onPress={handleLoggedOut}
                icon={
                    <Ionicons
                        name="log-out-outline"
                        size={22}
                        color={theme.colors.primary[500]}
                    />
                }
            />
        </View>
    ), [handleLoggedOut]);

    const bottomPadding = Math.max(safeBottom, 8) + TAB_BAR_HEIGHT + theme.spacing[6];

    return (
        <Screen>
            <Container>
                <AnimatedSectionList
                    sections={PROFILE_MENU as any[]}
                    onScroll={onHideOnScroll}
                    scrollEventThrottle={16}
                    ListHeaderComponent={
                        <UserProfile
                            name={profile?.name ?? ""}
                            username={profile?.username ?? ""}
                        />
                    }
                    ListFooterComponent={renderListFooter}
                    contentContainerStyle={{ paddingBottom: bottomPadding }}
                    keyExtractor={(item: any) => item.id}
                    renderItem={renderItem as any}
                    renderSectionHeader={renderSectionHeader as any}
                    renderSectionFooter={renderSectionFooter}
                    stickySectionHeadersEnabled={false}
                    showsVerticalScrollIndicator={false}
                    initialNumToRender={8}
                    maxToRenderPerBatch={8}
                    windowSize={10}
                    removeClippedSubviews
                />
            </Container>
        </Screen>
    );
}

const styles = StyleSheet.create({
    sectionTitle: {
        marginBottom: theme.spacing[3],
        marginTop: theme.spacing[3],
        paddingHorizontal: theme.spacing[3],
        fontSize: 14,
        fontWeight: "600",
        color: theme.colors.text.secondary,
        textTransform: "uppercase",
        letterSpacing: 0.6,
    },
    sectionSpacing: {
        height: theme.spacing[2],
    },
    footerContainer: {
        marginTop: theme.spacing[4],
        marginBottom: theme.spacing[6],
    },
});
