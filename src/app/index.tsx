import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { useUserStore } from '@/store/user.store';
import HomeSkeleton from '@/components/skeleton/HomeSkeleton';
import Screen from '@/components/layout/Screen';

export default function Index() {
  const [ready, setReady] = useState(false);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const isLoading = useUserStore((state) => state.isLoading);
  const hydrateSession = useUserStore((state) => state.hydrateSession);

  useEffect(() => {
    hydrateSession().finally(() => setReady(true));
  }, [hydrateSession]);

  if (!ready || isLoading) {
    return (
      <Screen>
        <HomeSkeleton />
      </Screen>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return <Redirect href="/home" />;
}
