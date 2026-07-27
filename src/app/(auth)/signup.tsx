import Screen from "@/components/layout/Screen";
import { AuthFooter } from "@/features/auth/components/AuthFooter";
import { AuthForm } from "@/features/auth/components/AuthForm";
import { AUTH_COPY } from "@/features/auth/constants";
import { useRegister } from "@/features/auth/hook/useAuthQuery";
import AuthScreen from "@/features/auth/screens/AuthScreen";
import type { RegisterFormValues } from "@/features/auth/validation/register.schema";
import { router } from "expo-router";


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
    <Screen safeArea={["bottom"]}>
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
