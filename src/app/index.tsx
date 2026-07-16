import { Redirect } from "expo-router";
import { useUserStore } from "@/store/user.store";
export default function Index() {
  const { isAuthenticated, isOnboardingCompleted } = useUserStore((state) => state);
console.log(isOnboardingCompleted)
  if(!isOnboardingCompleted) return <Redirect href="/(onboarding)" />;
  // if(isOnboardingCompleted && !isAuthenticated) return <Redirect href="/(auth)" />;
  return <Redirect href="/home" />;
}