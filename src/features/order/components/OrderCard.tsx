import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';

import { theme } from '@/themes';

export type OrderStatus =
  | 'Delivered'
  | 'Cancelled'
  | 'Preparing'
  | 'On the Way';

export interface OrderCardProps {
  orderNumber: string;
  restaurantName: string;
  orderDate: string;
  total: number;
  itemCount: number;
  status: OrderStatus;
  expanded?: boolean;
  onPress?: () => void;
}

const STATUS_COLORS: Record<OrderStatus, string> = {
  Delivered: '#22C55E',
  Cancelled: '#EF4444',
  Preparing: '#F59E0B',
  'On the Way': '#3B82F6',
};

const OrderCard = memo(function OrderCard({
  orderNumber,
  restaurantName,
  orderDate,
  total,
  itemCount,
  status,
  expanded = false,
  onPress,
}: OrderCardProps) {
  return (
    <Pressable
      style={styles.container}
      onPress={onPress}
    >
      <View style={styles.left}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="restaurant"
            size={22}
            color={theme.colors.primary[500]}
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.restaurant}>
            {restaurantName}
          </Text>

          <Text style={styles.orderNumber}>
            {orderNumber}
          </Text>

          <Text style={styles.date}>
            {orderDate}
          </Text>
        </View>
      </View>

      <View style={styles.right}>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: `${STATUS_COLORS[status]}20`,
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              {
                color: STATUS_COLORS[status],
              },
            ]}
          >
            {status}
          </Text>
        </View>

        <Text style={styles.total}>
          ₹{total}
        </Text>

        <Text style={styles.items}>
          {itemCount} {itemCount === 1 ? 'Item' : 'Items'}
        </Text>

        <Ionicons
          name={
            expanded
              ? 'chevron-up'
              : 'chevron-down'
          }
          size={20}
          color={theme.colors.text.secondary}
        />
      </View>
    </Pressable>
  );
});

export default OrderCard;

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
    padding: theme.spacing[4],
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  left: {
    flex: 1,
    flexDirection: 'row',
  },

  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    flex: 1,
    marginLeft: theme.spacing[3],
    justifyContent: 'center',
  },

  restaurant: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },

  orderNumber: {
    marginTop: 2,
    fontSize: 13,
    color: theme.colors.text.secondary,
  },

  date: {
    marginTop: 4,
    fontSize: 12,
    color: theme.colors.text.tertiary,
  },

  right: {
    alignItems: 'flex-end',
    gap: 6,
  },

  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },

  total: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },

  items: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
});