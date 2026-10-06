import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/features/profile/components/ScreenHeader";
import { theme } from "@/themes";

const Settings = () => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticEnabled, setHapticEnabled] = useState(true);

  return (
    <Screen centerContentOnTablet safeArea={["top", "bottom"]}>
      <ScreenHeader title="Settings" />

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>App Preferences</Text>

        <View style={styles.card}>
          {/* Sound Effects */}
          <View style={styles.row}>
            <View style={styles.iconWrap}>
              <Ionicons
                name="volume-high-outline"
                size={18}
                color={theme.colors.primary[500]}
              />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Sound Effects</Text>
              <Text style={styles.rowDescription}>
                Play audio feedback for orders and interactions
              </Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{
                false: theme.colors.border.medium,
                true: theme.colors.primary[500],
              }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.divider} />

          {/* Haptic Feedback */}
          <View style={styles.row}>
            <View style={styles.iconWrap}>
              <Ionicons
                name="phone-portrait-outline"
                size={18}
                color={theme.colors.primary[500]}
              />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Haptic Feedback</Text>
              <Text style={styles.rowDescription}>
                Vibrate on taps and state changes
              </Text>
            </View>
            <Switch
              value={hapticEnabled}
              onValueChange={setHapticEnabled}
              trackColor={{
                false: theme.colors.border.medium,
                true: theme.colors.primary[500],
              }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
      </View>
    </Screen>
  );
};

export default Settings;

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: theme.layout.screenPadding,
    paddingTop: theme.spacing[4],
  },

  sectionTitle: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: theme.spacing[2],
  },

  card: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border.light,
    paddingHorizontal: theme.spacing[4],
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: theme.spacing[3],
  },

  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[50],
    alignItems: "center",
    justifyContent: "center",
    marginRight: theme.spacing[3],
  },

  rowText: {
    flex: 1,
    paddingRight: theme.spacing[2],
  },

  rowTitle: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },

  rowDescription: {
    marginTop: 2,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.xs ?? 12,
    color: theme.colors.text.secondary,
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border.light,
  },
});