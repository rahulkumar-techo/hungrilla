import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/themes';

export interface OrderItemProps {
  /**
   * Food item name.
   * Example: "Chicken Burger"
   */
  name?: string;

  /**
   * Quantity of the ordered item.
   */
  quantity?: number;

  /**
   * Price of the ordered item.
   */
  price?: number;

  /**
   * Generic label.
   * Example: "Payment"
   */
  label?: string;

  /**
   * Generic value.
   * Example: "UPI"
   */
  value?: string;

  /**
   * Allows long values such as addresses.
   */
  multiline?: boolean;

  image?: string;
}

const OrderItem = ({
  name,
  quantity,
  price,
  label,
  value,

  multiline = false,
}: OrderItemProps) => {
  // Generic key/value row
  if (label && value) {
    return (
      <View style={styles.infoRow}>
        <Text style={styles.label}>{label}</Text>

        <Text
          numberOfLines={multiline ? undefined : 1}
          style={[
            styles.value,
            multiline && styles.multiline,
          ]}
        >
          {value}
        </Text>
      </View>
    );
  }

  // Ordered food item row
  return (
    <View style={styles.itemRow}>
      <View style={styles.left}>
        <Text style={styles.quantity}>
          {quantity}×
        </Text>

        <Text style={styles.name}>
          {name}
        </Text>
      </View>

      <Text style={styles.price}>
        ₹{price}
      </Text>
    </View>
  );
};

export default OrderItem;

const styles = StyleSheet.create({
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing[2],
  },

  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },

  quantity: {
    width: 32,
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },

  name: {
    flex: 1,
    fontSize: 15,
    color: theme.colors.text.primary,
  },

  price: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: theme.spacing[2],
  },

  label: {
    width: 120,
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },

  value: {
    flex: 1,
    textAlign: 'right',
    fontSize: 14,
    color: theme.colors.text.primary,
  },

  multiline: {
    lineHeight: 20,
  },
});