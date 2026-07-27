import { useLogin } from "@/features/auth/hook/useAuthQuery";
import { router } from "expo-router";
import Screen from "@/components/layout/Screen";
import AuthScreen from "@/features/auth/screens/AuthScreen";
import { AuthForm } from "@/features/auth/components/AuthForm";
import { AuthFooter } from "@/features/auth/components/AuthFooter";
import { AUTH_COPY } from "@/features/auth/constants";
import type { LoginFormValues } from "@/features/auth/validation/login.schema";

export default function LoginScreen() {
  const loginMutation = useLogin();

  const handleSubmit = async (values: LoginFormValues) => {
    try {
      await loginMutation.mutateAsync(values);
      router.replace("/");
    } catch {
      // mutation error is handled by the hook state
    }
  };

  return (
    <Screen safeArea={["bottom"]} >
      <AuthScreen onForgotPassword={() => router.push("/(auth)/forgot-password")}>
        <AuthForm
          mode="login"
          onForgotPassword={() => router.push("/(auth)/forgot-password")}
          onSubmit={handleSubmit}
          isSubmitting={loginMutation.isPending}
          submitError={loginMutation.error?.message ?? null}
        />
      </AuthScreen>
      <AuthFooter
        prompt={AUTH_COPY.login.togglePrompt}
        label={AUTH_COPY.login.toggleLabel}
        href="/(auth)/signup"
      />
    </Screen>
  );
}
