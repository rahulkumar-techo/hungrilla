import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { theme } from '@/themes';

export interface OrderActionsProps {
  /**
   * Called when the user taps the Reorder button.
   */
  onReorder?: () => void;

  /**
   * Called when the user taps the Download Invoice button.
   */
  onDownloadInvoice?: () => void;

  /**
   * Called when the user taps the Share Invoice button.
   */
  onShareInvoice?: () => void;

  /**
   * Disables the Reorder action.
   *
   * @default false
   */
  reorderDisabled?: boolean;

  /**
   * Disables the Download Invoice action.
   *
   * @default false
   */
  downloadDisabled?: boolean;

  /**
   * Disables the Share Invoice action.
   *
   * @default false
   */
  shareDisabled?: boolean;
}

interface ActionButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
  disabled?: boolean;
}

const ActionButton = ({
  icon,
  label,
  onPress,
  disabled,
}: ActionButtonProps) => (
  <Pressable
    style={({ pressed }) => [
      styles.button,
      pressed && !disabled && styles.pressed,
      disabled && styles.disabled,
    ]}
    disabled={disabled}
    onPress={onPress}
  >
    <Ionicons
      name={icon}
      size={18}
      color={
        disabled
          ? theme.colors.text.secondary
          : theme.colors.primary[500]
      }
    />

    <Text
      style={[
        styles.buttonText,
        disabled && styles.disabledText,
      ]}
    >
      {label}
    </Text>
  </Pressable>
);

const OrderActions = ({
  onReorder,
  onDownloadInvoice,
  onShareInvoice,
  reorderDisabled = false,
  downloadDisabled = false,
  shareDisabled = false,
}: OrderActionsProps) => {
  return (
    <View style={styles.container}>
      <ActionButton
        icon="refresh"
        label="Reorder"
        onPress={onReorder}
        disabled={reorderDisabled}
      />

      <ActionButton
        icon="document-text-outline"
        label="Invoice"
        onPress={onDownloadInvoice}
        disabled={downloadDisabled}
      />

      <ActionButton
        icon="share-social-outline"
        label="Share"
        onPress={onShareInvoice}
        disabled={shareDisabled}
      />
    </View>
  );
};

export default OrderActions;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: theme.spacing[2],
  },

  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing[1],
    height: 44,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
    backgroundColor: theme.colors.background.primary,
  },

  pressed: {
    opacity: 0.75,
  },

  disabled: {
    opacity: 0.45,
  },

  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },

  disabledText: {
    color: theme.colors.text.secondary,
  },
});

/*
┌────────────────────────────────────────────┐
│ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│ │ ↻        │ │ 📄       │ │ 📤       │     │
│ │ Reorder │ │ Invoice │ │ Share    │     │
│ └──────────┘ └──────────┘ └──────────┘     │
└────────────────────────────────────────────┘
*/ 