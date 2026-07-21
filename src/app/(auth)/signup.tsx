import { useRegister } from "@/features/auth/hook/useAuthQuery";
import { router } from "expo-router";
import Screen from "@/components/layout/Screen";
import AuthScreen from "@/features/auth/screens/AuthScreen";
import { AuthForm } from "@/features/auth/components/AuthForm";
import { AuthFooter } from "@/features/auth/components/AuthFooter";
import { AUTH_COPY } from "@/features/auth/constants";
import type { RegisterFormValues } from "@/features/auth/validation/register.schema";


export default function SignupScreen() {
  const registerMutation = useRegister();

  const handleSubmit = async (values: RegisterFormValues) => {
    try {
      await registerMutation.mutateAsync(values);
      router.replace("/");
    } catch {
      // mutation error is handled by the hook state
    }
  };

  return (
    <Screen>
      <AuthScreen>
        <AuthForm
          mode="register"
          onForgotPassword={() => { }}
          onSubmit={handleSubmit}
          isSubmitting={registerMutation.isPending}
          submitError={registerMutation.error?.message ?? null}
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
