import { Redirect } from "expo-router";
import { useUserStore } from "@/store/user.store";

/**
 * App entry route.
 */
export default function Index() {
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const isOnboardingCompleted = useUserStore((state) => state.isOnboardingCompleted);

  // 1. Check authentication
  if (!isAuthenticated) {
    return <Redirect href={"/(auth)/login"} />;
  }

  console.log({ isOnboardingCompleted });

  // 2. Check onboarding (Added the missing 'return' here)
  if (!isOnboardingCompleted) {
    return <Redirect href={"/(onboarding)"} />;
  }

  // 3. Authenticated and onboarded -> Home tabs
  return <Redirect href={"/home"} />;
}
