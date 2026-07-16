// features/auth/components/AuthFooter.tsx
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/themes';
import { AUTH_COPY } from '../constants';
import type { AuthFooterProps } from '../types';

const { colors, spacing, typography } = theme;

function AuthFooterBase({ mode, onToggle }: AuthFooterProps) {
  const copy = AUTH_COPY[mode];

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{copy.togglePrompt} </Text>
      <Pressable
        onPress={onToggle}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={copy.toggleLabel}
      >
        <Text style={styles.toggleLabel}>{copy.toggleLabel}</Text>
      </Pressable>
    </View>
  );
}

export const AuthFooter = React.memo(AuthFooterBase);
AuthFooter.displayName = 'AuthFooter';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing[8],
    paddingBottom: spacing[4],
  },
  prompt: {
    fontFamily: typography.family.regular,
    fontSize: typography.size.sm,
    color: colors.text.secondary,
  },
  toggleLabel: {
    fontFamily: typography.family.semiBold,
    fontSize: typography.size.sm,
    color: colors.text.link,
  },
});