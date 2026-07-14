import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@react-native-vector-icons/ionicons";
import { colors } from "@/themes";
import { getTotalItems, useCart } from "@/store/cart.store";
import CartNotification from "@/components/ui/CartNotification";
import { View } from "react-native";


const TAB_HEIGHT = 64;



export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();
  const totalItems = useCart((s) => getTotalItems(s));
  const lastAddedItem = useCart((s) => s.lastAddedItem);
  const notificationDismissed = useCart((s) => s.notificationDismissed);
  const dismissNotification = useCart((s) => s.dismissNotification);

  const showNotification = totalItems > 0 && !notificationDismissed;

  return (
    <View style={{ flex: 1 }}>
      <CartNotification
        item={showNotification ? lastAddedItem : null}
        onClose={dismissNotification}
      />
      <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.primary[500],
        tabBarInactiveTintColor: "#9CA3AF",
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
          marginBottom: 4,
        },
        tabBarStyle: {
          height: TAB_HEIGHT + bottom,
          paddingTop: 8,
          paddingBottom: Math.max(bottom, 8),
          borderTopWidth: 1,
          borderTopColor: "#F3F4F6",
          backgroundColor: "#FFFFFF",
          elevation: 12,
          shadowColor: "#000",
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: {
            width: 0,
            height: -4,
          },
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "compass" : "compass-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="cart"
        options={{
          title: "Cart",
          tabBarBadge: totalItems > 0 ? totalItems : undefined,
          tabBarBadgeStyle: {
            backgroundColor: "#FF6B35",
            color: "#fff",
            fontSize: 12,
            fontWeight: "600",
          },
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "cart" : "cart-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="favorites"
        options={{
          title: "Favorites",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "heart" : "heart-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "person" : "person-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
    </View>
  );
}
