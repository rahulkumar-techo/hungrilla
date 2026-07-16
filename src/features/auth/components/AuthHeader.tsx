// features/auth/components/AuthHeader.tsx
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, Layout } from 'react-native-reanimated';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { theme } from '@/themes';
import { AUTH_COPY } from '../constants';
import type { AuthHeaderProps } from '../types';

const { colors, spacing, radius, typography } = theme;

function AuthHeaderBase({ mode }: AuthHeaderProps) {
  const copy = AUTH_COPY[mode];

  return (
    <View style={styles.container}>
      <View style={styles.logoWrapper}>
        <Ionicons name="restaurant" size={theme.icon.lg} color={colors.primary[500]} />
      </View>

      <Animated.View
        key={mode}
        entering={FadeIn.duration(theme.animation.normal)}
        exiting={FadeOut.duration(theme.animation.fast)}
        layout={Layout.duration(theme.animation.normal)}
        style={styles.textWrapper}
      >
        <Text style={styles.heading}>{copy.heading}</Text>
        <Text style={styles.subheading}>{copy.subheading}</Text>
      </Animated.View>
    </View>
  );
}

export const AuthHeader = React.memo(AuthHeaderBase);
AuthHeader.displayName = 'AuthHeader';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: spacing[8],
  },
  logoWrapper: {
    width: 64,
    height: 64,
    borderRadius: radius.xl,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[5],
  },
  textWrapper: {
    alignItems: 'center',
  },
  heading: {
    fontFamily: typography.family.bold,
    fontSize: typography.size['3xl'],
    lineHeight: typography.lineHeight['3xl'],
    color: colors.text.primary,
    marginBottom: spacing[1],
  },
  subheading: {
    fontFamily: typography.family.regular,
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
    color: colors.text.secondary,
  },
});