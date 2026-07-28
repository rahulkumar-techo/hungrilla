import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Tabs } from "expo-router";
import { colors } from "@/themes";

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>>[0];

const ICON_SIZE = 24;

export interface TabBarButtonProps {
  route: TabBarProps["state"]["routes"][number];
  index: number;
  isFocused: boolean;
  options: TabBarProps["descriptors"][string]["options"];
  navigation: TabBarProps["navigation"];
  totalItems?: number;
}

/**
 * Individual Tab Bar Button Component
 * Handles press events, navigation switching, accessibility roles, active colors, and notification badges.
 */
export function TabBarButton({
  route,
  isFocused,
  options,
  navigation,
  totalItems = 0,
}: TabBarButtonProps) {
  const activeColor = colors.primary[500];
  const inactiveColor = "#9CA3AF";
  const currentColor = isFocused ? activeColor : inactiveColor;

  // Handles single press navigation events
  const onPress = () => {
    const event = navigation.emit({
      type: "tabPress",
      target: route.key,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      navigation.navigate(route.name, route.params);
    }
  };

  // Handles long press tab events
  const onLongPress = () => {
    navigation.emit({
      type: "tabLongPress",
      target: route.key,
    });
  };

  const label = (options.title ?? route.name) as string;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={options.tabBarAccessibilityLabel}
      testID={options.tabBarButtonTestID}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.tabButton}
    >
      <View style={styles.iconContainer}>
        {/* Render custom tab icon passed from route options */}
        {options.tabBarIcon?.({
          focused: isFocused,
          color: currentColor,
          size: ICON_SIZE,
        })}

        {/* Display badge for cart route when total items > 0 */}
        {route.name === "cart" && totalItems > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{totalItems}</Text>
          </View>
        )}
      </View>

      <Text style={[styles.label, { color: currentColor }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 8,
  },
  iconContainer: {
    position: "relative",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },
  badge: {
    position: "absolute",
    right: -10,
    top: -6,
    backgroundColor: "#FF6B35",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
  },
});
