import Ionicons from "@react-native-vector-icons/ionicons";
import { Redirect, Tabs } from "expo-router";
import { Animated, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUserStore } from "@/store/user.store";
import { CustomTabBar } from "@/components/tabBar/CustomTabBar";
import {
  TabBarVisibilityProvider,
  useTabBarVisibility,
} from "@/context/TabBarVisibilityContext";

const TAB_HEIGHT = 64;

function AnimatedTabBar(props: any) {
  const ctx = useTabBarVisibility();

  return (
    <Animated.View style={{ transform: [{ translateY: ctx?.translateY ?? 0 }] }}>
      <CustomTabBar {...props} />
    </Animated.View>
  );
}

/**
 * Customer Tab Layout Root Component
 * Configures top-level tab routes and delegates custom animated tab bar rendering to `CustomTabBar`.
 */
export default function TabLayout() {
  const user = useUserStore((state) => state.user);
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const { bottom } = useSafeAreaInsets();
  const fullTabHeight = TAB_HEIGHT + bottom;

  // Role Gate: Redirect delivery partners to the dedicated rider layout
  if (isHydrated && isAuthenticated && user?.role === "delivery") {
    return <Redirect href="/(rider)/(tabs)/home" />;
  }

  return (
    <TabBarVisibilityProvider tabBarHeight={fullTabHeight}>
      <View style={styles.container}>
        <Tabs
          backBehavior="none"
          screenOptions={{
            headerShown: false,
          }}
          tabBar={(props) => (
            <AnimatedTabBar
              {...props}
              fullTabHeight={fullTabHeight}
              bottom={bottom}
            />
          )}
        >
          <Tabs.Screen
            name="home"
            options={{
              title: "Home",
              headerShown: false,
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? "home" : "home-outline"} size={size} color={color} />
              ),
            }}
          />

          <Tabs.Screen
            name="explore"
            options={{
              title: "Explore",
              headerShown: false,
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? "compass" : "compass-outline"} size={size} color={color} />
              ),
            }}
          />

          <Tabs.Screen
            name="cart"
            options={{
              title: "Cart",
              headerShown: false,
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? "cart" : "cart-outline"} size={size} color={color} />
              ),
            }}
          />

          <Tabs.Screen
            name="favorites"
            options={{
              title: "Favorites",
              headerShown: false,
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? "heart" : "heart-outline"} size={size} color={color} />
              ),
            }}
          />

          <Tabs.Screen
            name="profile"
            options={{
              title: "Profile",
              headerShown: false,
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? "person" : "person-outline"} size={size} color={color} />
              ),
            }}
          />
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