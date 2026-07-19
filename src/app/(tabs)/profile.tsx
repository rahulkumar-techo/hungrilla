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



export default function Profile() {
    const profile = useUserStore((state)=>state.user);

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
                onPress={() => router.push(item.route)}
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

    return (
        <Screen>
          <Container>
              <SectionList
                sections={PROFILE_MENU}
                ListHeaderComponent={
                    <UserProfile
                        name={profile?.name??""}
                        username={profile?.username??""}
                    />
                }
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                renderSectionHeader={renderSectionHeader}
                renderSectionFooter={renderSectionFooter}
                stickySectionHeadersEnabled={false}
                showsVerticalScrollIndicator={false}
                // contentContainerStyle={styles.content}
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
    content: {
        // paddingVertical: theme.spacing[1],
    },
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
        // height: theme.spacing[1],
    },
});