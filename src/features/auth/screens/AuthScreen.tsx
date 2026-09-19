import React, { useCallback } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '@/themes';
import { AuthHeader } from '../components/AuthHeader';
import { SocialAuth } from '../components/SocialAuth';
import type { SocialProviderId } from '../types';
import { useDeviceType } from '@/hooks/useDeviceType';

const { colors, spacing } = theme;

interface AuthScreenProps {
  children: React.ReactNode;
  onForgotPassword?: () => void;
}

export default function AuthScreen({
  children,
  onForgotPassword,
}: AuthScreenProps) {
  const { isSmallMobile, isTablet, isDesktop } = useDeviceType();

  const handleSocialProviderPress = useCallback((provider: SocialProviderId) => {
    console.log(`[auth] social login pressed: ${provider}`);
  }, []);

  const isWide = isTablet || isDesktop;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isSmallMobile && styles.scrollContentSmall,
            isWide && styles.scrollContentTablet,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthHeader />

          {children}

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
  scrollContentSmall: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[6],
  },
  scrollContentTablet: {
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    paddingTop: spacing[12],
  },
});
