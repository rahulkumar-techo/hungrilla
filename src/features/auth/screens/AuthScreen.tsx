// features/auth/screens/AuthScreen.tsx
import React, { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Animated, { Layout } from 'react-native-reanimated';
import { theme } from '@/themes';
import { AuthHeader } from '../components/AuthHeader';
import { AuthForm } from '../components/AuthForm';
import { SocialAuth } from '../components/SocialAuth';
import { AuthFooter } from '../components/AuthFooter';
import { ROUTES } from '../constants';
import type { AuthMode, SocialProviderId } from '../types';

interface AuthScreenProps {
  onSuccess?: () => void;
}

const { colors, spacing } = theme;

export default function AuthScreen({ onSuccess }: AuthScreenProps) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('login');

  const handleToggleMode = useCallback(() => {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
  }, []);

  const handleForgotPassword = useCallback(() => {
    router.push("/(auth)/forgot-password");
  }, [router]);

  const handleSocialProviderPress = useCallback((provider: SocialProviderId) => {
    // eslint-disable-next-line no-console
    console.log(`[auth] social login pressed: ${provider}`);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthHeader mode={mode} />

          <Animated.View layout={Layout.duration(theme.animation.normal)}>
            <AuthForm mode={mode} onForgotPassword={handleForgotPassword} onSuccess={onSuccess} />
          </Animated.View>

          <SocialAuth onProviderPress={handleSocialProviderPress} />

          <View style={styles.footerSpacer} />

          <AuthFooter mode={mode} onToggle={handleToggleMode} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    // paddingHorizontal: spacing[6],
    paddingTop: spacing[10],
    paddingBottom: spacing[6],
  },
  footerSpacer: {
    flex: 1,
    minHeight: spacing[4],
  },
});