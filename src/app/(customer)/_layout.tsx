import { Redirect, Slot } from "expo-router";
import { useUserStore } from "@/store/user.store";

/**
 * Customer Root Layout Gate.
 * Enforces strict role boundary: prevents riders from accidentally opening customer screens.
 */
export default function CustomerLayout() {
  const user = useUserStore((state) => state.user);
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  // 1. Wait for session hydration
  if (!isHydrated) {
    return null;
  }

  // 2. Strict Role Gate: If logged in as delivery partner, redirect directly to rider home
  if (isAuthenticated && user?.role === "delivery") {
    return <Redirect href="/(rider)/(tabs)/home" />;
  }

  return <Slot />;
}
