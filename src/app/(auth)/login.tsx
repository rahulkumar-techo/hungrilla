import { useState } from "react";
import { router } from "expo-router";
import { useUserStore } from "@/store/user.store";
import { authApi } from "@/apis/auth.api";
import Screen from "@/components/layout/Screen";
import AuthScreen from "@/features/auth/screens/AuthScreen";
import { AuthForm } from "@/features/auth/components/AuthForm";
import { AuthFooter } from "@/features/auth/components/AuthFooter";
import { AUTH_COPY } from "@/features/auth/constants";
import type { LoginFormValues } from "@/features/auth/validation/login.schema";

export default function LoginScreen() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const login = useUserStore((state) => state.login);

  const handleSubmit = async (values: LoginFormValues) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const { user, tokens } = await authApi.login(values);

      const profile = {
        id: user.id,
        fullName: user.name,
        firstName: user.name.split(" ")[0] || user.name,
        lastName: user.name.split(" ").slice(1).join(" ") || "",
        email: "",
        phone: user.phone,
        avatar: null,
        role: user.role as "USER" | "ADMIN",
        isEmailVerified: false,
        isPhoneVerified: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        currentLocation:null
      };

      await login(tokens, profile);
      router.replace("/");
    } catch {
      setError("Invalid username or password");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen>
      <AuthScreen onForgotPassword={() => router.push("/(auth)/forgot-password")}>
        <AuthForm
          mode="login"
          onForgotPassword={() => router.push("/(auth)/forgot-password")}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          submitError={error}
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
