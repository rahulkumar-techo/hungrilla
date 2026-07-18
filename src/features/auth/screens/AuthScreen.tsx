import React, { useCallback } from 'react';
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
import { SocialAuth } from '../components/SocialAuth';
import { ROUTES } from '../constants';
import type { SocialProviderId } from '../types';

const { colors, spacing } = theme;

interface AuthScreenProps {
  children: React.ReactNode;
  onForgotPassword?: () => void;
}

export default function AuthScreen({
  children,
  onForgotPassword,
}: AuthScreenProps) {
  const router = useRouter();

  const handleForgotPassword = useCallback(() => {
    if (onForgotPassword) {
      onForgotPassword();
    } else {
      router.push(ROUTES.FORGOT_PASSWORD);
    }
  }, [onForgotPassword, router]);

  const handleSocialProviderPress = useCallback((provider: SocialProviderId) => {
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
          <AuthHeader />

          <Animated.View layout={Layout.duration(theme.animation.normal)}>
            {children}
          </Animated.View>

          <SocialAuth onProviderPress={handleSocialProviderPress} />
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
    paddingHorizontal: spacing[6],
    paddingTop: spacing[10],
    paddingBottom: spacing[6],
  },
});
