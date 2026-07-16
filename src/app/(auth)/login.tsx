import { router } from "expo-router";
import { useUserStore } from "@/store/user.store";
import AuthScreen from "@/features/auth/screens/AuthScreen";
import Screen from "@/components/layout/Screen";

export default function LoginScreen() {
  const login = useUserStore((state) => state.login);
  const existingProfile = useUserStore((state) => state.profile);

  const handleSuccess = () => {
    const profile = useUserStore.getState().profile;

    if (!profile) return;

    login(
      {
        accessToken: "",
        refreshToken: "",
        accessTokenExpiresAt: 0,
        refreshTokenExpiresAt: 0,
      },
      profile
    );

    router.replace("/(tabs)/home");
  };

  return <Screen keyboard>
    <AuthScreen onSuccess={handleSuccess} />
  </Screen>;
}
