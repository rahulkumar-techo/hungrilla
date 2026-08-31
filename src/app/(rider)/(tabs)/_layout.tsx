import React from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Redirect, Tabs } from "expo-router";
import { Animated, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useUserStore } from "@/store/user.store";
import { CustomTabBar, CustomTabBarProps } from "@/components/tabBar/CustomTabBar";
import {
  TabBarVisibilityProvider,
  useTabBarVisibility,
} from "@/context/TabBarVisibilityContext";

const TAB_HEIGHT = 64;

type IconName = React.ComponentProps<typeof Ionicons>["name"];

type TabConfig = {
  name: string;
  title: string;
  activeIcon: IconName;
  inactiveIcon: IconName;
};

const TABS: TabConfig[] = [
  {
    name: "home",
    title: "Home",
    activeIcon: "home",
    inactiveIcon: "home-outline",
  },
  {
    name: "available",
    title: "Available",
    activeIcon: "list",
    inactiveIcon: "list-outline",
  },
  {
    name: "active",
    title: "Active",
    activeIcon: "cube",
    inactiveIcon: "cube-outline",
  },
  {
    name: "done",
    title: "Done",
    activeIcon: "checkmark-circle",
    inactiveIcon: "checkmark-circle-outline",
  },
  {
    name: "profile",
    title: "Profile",
    activeIcon: "person",
    inactiveIcon: "person-outline",
  },
];

/**
 * AnimatedTabBar wrapper component that applies translation transforms
 * driven by the TabBarVisibilityContext.
 */
function AnimatedTabBar(props: CustomTabBarProps) {
  const ctx = useTabBarVisibility();

  return (
    <Animated.View
      style={{
        transform: [{ translateY: ctx?.translateY ?? 0 }],
      }}
    >
      <CustomTabBar {...props} />
    </Animated.View>
  );
}

/**
 * Rider Tab Layout Root Component
 * Configures top-level tab routes and delegates custom animated tab bar rendering to `CustomTabBar`.
 */
export default function TabLayout() {
  const user = useUserStore((state) => state.user);
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const { bottom } = useSafeAreaInsets();
  const fullTabHeight = TAB_HEIGHT + bottom;

  // Strict Role Gate: Protect rider tabs from unauthenticated or non-delivery users
  if (!isHydrated) {
    return null;
  }
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }
  if (user?.role !== "delivery") {
    return <Redirect href="/(customer)/(tabs)/home" />;
  }


  return (
    <TabBarVisibilityProvider tabBarHeight={fullTabHeight}>
      <View style={styles.container}>
        <Tabs
            backBehavior="none"
          tabBar={(props) => (
            <AnimatedTabBar
              {...props}
              fullTabHeight={fullTabHeight}
              bottom={bottom}
            />
          )}
          screenOptions={{
            headerShown: false,
            tabBarHideOnKeyboard: true,
          }}
        >
          {TABS.map((tab) => (
            <Tabs.Screen
              key={tab.name}
              name={tab.name}
              options={{
                title: tab.title,
                tabBarIcon: ({ color, size, focused }) => (
                  <Ionicons
                    name={focused ? tab.activeIcon : tab.inactiveIcon}
                    size={size}
                    color={color}
                  />
                ),
              }}
            />
          ))}
        </Tabs>
      </View>
    </TabBarVisibilityProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});