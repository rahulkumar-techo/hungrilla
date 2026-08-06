import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { IoniconsIconName } from '@react-native-vector-icons/ionicons';
import Ionicons from '@react-native-vector-icons/ionicons';

import { theme } from '@/themes';

export interface OrderActionsProps {
  onReorder?: () => void;
  onDownloadInvoice?: () => void;
  onShareInvoice?: () => void;
  onEmailInvoice?: () => void;

  reorderDisabled?: boolean;
  downloadDisabled?: boolean;
  shareDisabled?: boolean;
  
  // Fix 1: Change 'loading' boolean prop to accept the exact explicit action tracking string type 
  activeAction?: 'download' | 'share' | 'print' | null;
}

interface ActionButtonProps {
  icon: IoniconsIconName;
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
}

const ActionButton = ({
  icon,
  label,
  onPress,
  disabled,
  loading
}: ActionButtonProps) => (
  <>
    {
      loading ?
        // Fix 2: Wrap ActivityIndicator in a View that mirrors the style profile of a normal button
        // This stops layout breaking or collapsing when the indicator replaces the text
        <View style={[styles.actionButton, styles.disabled]}>
          <ActivityIndicator size="small" color={theme.colors.primary[500]} />
        </View>
        :
        <Pressable
          disabled={disabled}
          onPress={onPress}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && !disabled && styles.pressed,
            disabled && styles.disabled,
          ]}
          android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
        >
          <View style={styles.iconContainer}>
            <Ionicons
              name={icon}
              size={22}
              color={
                disabled
                  ? theme.colors.text.secondary
                  : theme.colors.primary[500]
              }
            />
          </View>

          <Text
            style={[
              styles.actionLabel,
              disabled && styles.disabledText,
            ]}
            numberOfLines={1}
          >
            {label}
          </Text>
        </Pressable>
    }
  </>
);

const OrderActions = ({
  onReorder,
  onDownloadInvoice,
  onShareInvoice,
  onEmailInvoice,
  reorderDisabled = false,
  downloadDisabled = false,
  shareDisabled = false,
  activeAction = null // Default parameter value to prevent empty configuration breaks
}: OrderActionsProps) => {
  // Fix 3: Calculate if ANY background action is executing globally on this item row.
  // If true, we block input across all alternative buttons to avoid concurrent multi-clicking bugs.
  const isAnyActionRunning = activeAction !== null;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>Quick Actions</Text>

      <View style={styles.actionsRow}>
        <ActionButton
          icon="refresh"
          label="Reorder"
          onPress={onReorder}
          disabled={reorderDisabled || isAnyActionRunning} // Disable re-order updates during runtime generation passes
        />

        <ActionButton
          icon="document-text-outline"
          label="Invoice"
          onPress={onDownloadInvoice}
          disabled={downloadDisabled || isAnyActionRunning}
          // Fix 4: Check if this specific download key string token matches
          loading={activeAction === 'download'} 
        />

        <ActionButton
          icon="share-social-outline"
          label="Share"
          onPress={onShareInvoice}
          disabled={shareDisabled || isAnyActionRunning}
          // Fix 5: Check if this specific share key string token matches
          loading={activeAction === 'share'}
        />
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.emailCard,
          (pressed || isAnyActionRunning) && styles.pressed,
        ]}
        onPress={onEmailInvoice}
        disabled={isAnyActionRunning} // Disable interactions if an operation is active
      >
        <View style={styles.emailIcon}>
          <Ionicons
            name="mail-outline"
            size={18}
            color={theme.colors.primary[500]}
          />
        </View>

        <View style={styles.emailContent}>
          <Text style={styles.emailTitle}>
            Need a detailed invoice?
          </Text>

          <Text style={styles.emailSubtitle}>
            Send the complete invoice to your email.
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={18}
          color={theme.colors.text.secondary}
        />
      </Pressable>
    </View>
  );
};

export default OrderActions;

const styles = StyleSheet.create({
  wrapper: {
    gap: theme.spacing[4],
  },

  title: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },

  actionsRow: {
    flexDirection: 'row',
    gap: theme.spacing[3],
  },

  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.background.secondary,
    gap: theme.spacing[2],
    minHeight: 90, // Prevents row jumping or snapping heights when showing loader views
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.primary[50],
  },

  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },

  emailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.primary[50],
    borderWidth: 1,
    borderColor: theme.colors.primary[100],
  },

  emailIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
    marginRight: 12,
  },

  emailContent: {
    flex: 1,
  },

  emailTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },

  emailSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: theme.colors.text.secondary,
    lineHeight: 18,
  },

  pressed: {
    opacity: 0.8,
  },

  disabled: {
    opacity: 0.45,
  },

  disabledText: {
    color: theme.colors.text.secondary,
  },
});
