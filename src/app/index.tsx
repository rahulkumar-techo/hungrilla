import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useUserStore } from '@/store/user.store';

export default function Index() {
  const isHydrated = useUserStore.persist.hasHydrated();
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const isOnboardingCompleted = useUserStore(
    (state) => state.isOnboardingCompleted
  );

  if (!isHydrated) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator />
      </View>
    );
  }

  if (!isOnboardingCompleted) {
    return <Redirect href="/(onboarding)" />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return <Redirect href="/home" />;
}