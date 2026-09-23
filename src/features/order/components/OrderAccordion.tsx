import React, { useState, memo, useCallback, useMemo } from 'react';
import {
  LayoutAnimation,
  StyleSheet,
  View,
} from 'react-native';

import { theme } from '@/themes';

import OrderCard, { OrderStatus } from './OrderCard';
import OrderActions from './OrderActions';
import Invoice from './Invoice';
import { buildInvoice } from '@/utils/buildInvoice';
import type { UserOrderQueryOrder } from '../order.types';

export interface OrderItemData {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

// Maps platform database raw status labels safely to native UI presentation variants
const STATUS_LABELS: Record<string, OrderStatus> = {
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  preparing: 'Preparing',
  ready: 'Preparing',
  picked_up: 'On the Way',
  on_the_way: 'On the Way',
  out_for_delivery: 'On the Way',
  accepted: 'On the Way',
  confirmed: 'On the Way',
  placed: 'Preparing',
  pending: 'Preparing',
};

// Generates structural screen string preview representations depending on card total contents
const getOrderTitle = (items?: UserOrderQueryOrder['items']): string => {
  if (!items || !items.length) return 'Food Order';
  if (items.length === 1) return items[0]?.name || 'Food Order';
  return `${items[0]?.name || 'Item'} +${items.length - 1} more`;
};

// Sanitizes platform localized timestamp sequences properly
const formatOrderDate = (iso?: string): string => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export interface OrderAccordionProps {
  order: UserOrderQueryOrder;
  onReorder: () => void;
  onDownloadInvoice: () => void;
  onShareInvoice: () => void;
  displayActionBtn?: boolean;
  // Use explicit action tracking string type here matching hook contracts
  activeAction?: 'download' | 'share' | 'print' | null; 
}

const OrderAccordion = memo(function OrderAccordion({
  order,
  onReorder,
  onDownloadInvoice,
  onShareInvoice,
  activeAction = null,
  displayActionBtn = true,
}: OrderAccordionProps) {
  const [expanded, setExpanded] = useState(false);

  // Layout presentation accordion transition trigger
  const toggleAccordion = useCallback(() => {
    LayoutAnimation.configureNext(
      LayoutAnimation.Presets.easeInEaseOut,
    );
    setExpanded(prev => !prev);
  }, []);

  const title = useMemo(() => getOrderTitle(order.items), [order.items]);
  const status: OrderStatus = useMemo(
    () => STATUS_LABELS[order.orderStatus?.toLowerCase()] ?? 'Preparing',
    [order.orderStatus]
  );
  const itemCount = useMemo(
    () => (order.items || []).reduce((sum, i) => sum + (Number(i.quantity) || 1), 0),
    [order.items]
  );
  const orderDate = useMemo(() => formatOrderDate(order.createdAt), [order.createdAt]);
  const invoice = useMemo(
    () => (expanded ? buildInvoice(order) : null),
    [expanded, order]
  );

  return (
    <View style={styles.container}>
      <OrderCard
        expanded={expanded}
        orderNumber={order.id}
        restaurantName={title}
        orderDate={orderDate}
        status={status}
        total={order.totalAmount}
        itemCount={itemCount}
        onPress={toggleAccordion}
      />

      {expanded && displayActionBtn && invoice ? (
        <View style={styles.content}>
          <View style={styles.section}>
            <Invoice
              invoice={invoice}
            />
          </View>

          <View style={styles.divider} />

          {/* Fix: Pass down activeAction string context prop to identify the running operation */}
          <OrderActions
            onReorder={onReorder}
            onDownloadInvoice={onDownloadInvoice}
            onShareInvoice={onShareInvoice}
            activeAction={activeAction}
          />
        </View>
      ) : null}
    </View>
  );
});

export default OrderAccordion;

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing[4],
    overflow: 'hidden',
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.background.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
  },
  content: {
    paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[4],
  },
  section: {
    gap: theme.spacing[2],
  },
  divider: {
    height: 1,
    marginVertical: theme.spacing[4],
    backgroundColor: theme.colors.border.medium,
  },
});
