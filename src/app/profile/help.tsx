import React, { useCallback } from "react";
import { Alert, Linking, StyleSheet, View } from "react-native";
import { FlashList } from "@shopify/flash-list";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/features/profile/components/ScreenHeader";
import HelpHeaderCard from "@/features/profile/components/HelpHeaderCard";
import HelpSupportCard from "@/features/profile/components/HelpSupportCard";
import { HELP_SUPPORT, HelpSupportItem } from "@/features/profile/constants/helpSupport";
import { theme } from "@/themes";

// Extracted hair-line divider out of the render loop for optimal FlashList performance
const ListDivider = () => <View style={styles.divider} />;

/**
 * HelpScreen Component
 *
 * Provides customer support contact methods (Live Chat, Phone Call, Email).
 * Built with the exact same visual hierarchy and layout boundaries as `AboutScreen`.
 */
export default function HelpScreen() {
  /**
   * Dispatches the appropriate support action based on channel clicked.
   */
  const handleItemPress = useCallback((item: HelpSupportItem) => {
    switch (item.id) {
      case "call":
        Linking.openURL("tel:+919876543210").catch(() => {
          Alert.alert("Unable to Call", "Please dial +91 98765 43210 directly.");
        });
        break;

      case "email":
        Linking.openURL("mailto:support@hungrilla.com?subject=Support%20Request").catch(() => {
          Alert.alert("Unable to Open Email", "Please email us at support@hungrilla.com");
        });
        break;

      case "chat":
      default:
        Alert.alert(
          "Live Chat",
          "Connecting you to a support agent. Please wait a moment...",
          [{ text: "OK" }]
        );
        break;
    }
  }, []);

  return (
    <Screen centerContentOnTablet>
      {/* Top Navigation Header */}
      <ScreenHeader title="Help & Support" />

      {/* Strict boundary wrapper for FlashList layout */}
      <View style={styles.listWrapper}>
        <FlashList
          data={HELP_SUPPORT}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          // Top Intro / Support Card (mirrors AppInfoCard on About screen)
          ListHeaderComponent={<HelpHeaderCard />}
          // Applied layout styling matching About screen
          contentContainerStyle={styles.content}
          renderItem={({ item }) => (
            <HelpSupportCard
              title={item.title}
              description={item.description}
              icon={item.icon}
              onPress={() => handleItemPress(item)}
            />
          )}
          // Hair-line separation between support cards
          ItemSeparatorComponent={ListDivider}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  listWrapper: {
    flex: 1,
    width: "100%",
  },
  content: {
    paddingHorizontal: theme.layout.screenPadding,
    paddingTop: theme.spacing[4],
    paddingBottom: theme.spacing[8], // Safe space allocation at bottom
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border.light,
  },
});
