import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useCallback, useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/features/profile/components/ScreenHeader";
import { theme } from "@/themes";
import { useNotificationPermission } from "@/features/notification/hooks/useNotificationPermission";

const Settings = () => {
  const {
    hasNotificationPermission,
    checkNotificationPermission,
    requestNotificationPermission,
  } = useNotificationPermission();

  const [pushEnabled, setPushEnabled] = useState(hasNotificationPermission);
  const [localEnabled, setLocalEnabled] = useState(true);

  // Silently check permission whenever screen comes into focus
  useFocusEffect(
    useCallback(() => {
      checkNotificationPermission();
    }, [checkNotificationPermission])
  );


  const handleTogglePush = async (value: boolean) => {
    if (value) {
      if (!hasNotificationPermission) {
        const granted = await requestNotificationPermission();
        setPushEnabled(granted);
      } else {
        setPushEnabled(true);
      }
    } else {
      setPushEnabled(false);
    }
  };

  const handleToggleLocal = async (value: boolean) => {
    if (value) {
      if (!hasNotificationPermission) {
        const granted = await requestNotificationPermission();
        setLocalEnabled(granted);
      } else {
        setLocalEnabled(true);
      }
    } else {
      setLocalEnabled(false);
    }
  };

  return (
    <Screen centerContentOnTablet safeArea={["top", "bottom"]}>
      <ScreenHeader title="Settings" />

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Notifications</Text>

        <View style={styles.card}>
          {/* Push Notifications */}
          <View style={styles.row}>
            <View style={styles.iconWrap}>
              <Ionicons
                name="notifications-outline"
                size={18}
                color={theme.colors.primary[500]}
              />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Push Notifications</Text>
              <Text style={styles.rowDescription}>
                Receive remote updates and order status alerts
              </Text>
            </View>
            <Switch
              value={pushEnabled && hasNotificationPermission}
              onValueChange={handleTogglePush}
              trackColor={{
                false: theme.colors.border.medium,
                true: theme.colors.primary[500],
              }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.divider} />

          {/* Local Notifications */}
          <View style={styles.row}>
            <View style={styles.iconWrap}>
              <Ionicons
                name="phone-portrait-outline"
                size={18}
                color={theme.colors.primary[500]}
              />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Local Notifications</Text>
              <Text style={styles.rowDescription}>
                Receive in-app alerts and immediate device updates
              </Text>
            </View>
            <Switch
              value={localEnabled}
              onValueChange={handleToggleLocal}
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