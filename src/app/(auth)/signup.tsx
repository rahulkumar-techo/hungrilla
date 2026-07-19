import { useState } from "react";
import { router } from "expo-router";
import { useUserStore } from "@/store/user.store";
import { authApi } from "@/apis/auth.api";
import Screen from "@/components/layout/Screen";
import AuthScreen from "@/features/auth/screens/AuthScreen";
import { AuthForm } from "@/features/auth/components/AuthForm";
import { AuthFooter } from "@/features/auth/components/AuthFooter";
import { AUTH_COPY } from "@/features/auth/constants";
import type { RegisterFormValues } from "@/features/auth/validation/register.schema";

export default function SignupScreen() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const login = useUserStore((state) => state.login);

  const handleSubmit = async (values: RegisterFormValues) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const { user, tokens } = await authApi.register(values);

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
        currentLocation: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await login(tokens, profile);
      router.replace("/(tabs)/home");
    } catch {
      setError("Signup failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen>
      <AuthScreen>
        <AuthForm
          mode="register"
          onForgotPassword={() => { }}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          submitError={error}
        />
      </AuthScreen>
      <AuthFooter
        prompt={AUTH_COPY.register.togglePrompt}
        label={AUTH_COPY.register.toggleLabel}
        href="/(auth)/login"
      />
    </Screen>
  );
}
