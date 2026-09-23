import { Stack } from "expo-router";
import { screenTransition } from "@/utils/transitions";

export default function AuthLayout() {
  return (
    <Stack screenOptions={screenTransition}>
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
