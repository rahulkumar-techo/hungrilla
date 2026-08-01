import React from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { Tabs } from "expo-router";
import { useAnimatedTabVisibility } from "@/hooks/useAnimatedTabVisibility";
import { TabBarButton } from "./TabBarButton";
import { useCart } from "@/store/cart.store";
import { theme } from "@/themes";

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>>[0];

export interface CustomTabBarProps extends TabBarProps {
  /** Height of the tab bar excluding safe area insets */
  fullTabHeight: number;
  /** Bottom safe area inset from useSafeAreaInsets */
  bottom: number;
}

/**
 * Custom Tab Bar Component
 * Extracted from `_layout.tsx` per Single Responsibility Principle (SRP).
 * Wraps tab navigation buttons inside a fixed bounding box with UI-thread translation & opacity animations.
 *
 * NOTE: This component applies TWO animation layers:
 * 1. Outer Animated.View in _layout.tsx → driven by TabBarVisibilityContext (React Native Animated)
 * 2. Inner Animated.View below → driven by tabBarProgress (Reanimated makeMutable via useAnimatedTabVisibility)
 *
 * The inner animation is the one that can get "stuck" hidden after logout/login because
 * tabBarProgress is a global mutable. It is reset in TabBarVisibilityProvider on mount.
 */
export function CustomTabBar(props: CustomTabBarProps) {
  const { state, descriptors, navigation, fullTabHeight, bottom } = props;

  // Reanimated style derived from global tabBarProgress shared value
  const animatedTabStyle = useAnimatedTabVisibility(fullTabHeight);

  // Cart item count for badge rendering
  const totalItems = useCart((s) => s.items.length);

  return (
    // Fixed outer container strictly bounded to avoid layout shifts when sliding out
    <View style={[styles.overflowContainer, { height: fullTabHeight }]}>
      <Animated.View
        style={[
          styles.animatedWrapper,
          animatedTabStyle,
          {
            height: fullTabHeight,
            paddingBottom: Math.max(bottom, 8),
          },
        ]}
      >
        {/* Render individual tab buttons */}
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          return (
            <TabBarButton
              key={route.key}
              route={route}
              index={index}
              isFocused={isFocused}
              options={options}
              navigation={navigation}
              totalItems={totalItems}
            />
          );
        })}
      </Animated.View>
    </View>
  );
}



const styles = StyleSheet.create({
  overflowContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    overflow: "hidden",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  animatedWrapper: {
    width: "100%",
    flexDirection: "row",
    backgroundColor: theme.colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: -4,
    },
  },
});
