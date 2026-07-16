import React, { useState } from 'react';
import {
  LayoutAnimation,
  StyleSheet,
  View,
} from 'react-native';

import { theme } from '@/themes';

import OrderCard, { OrderStatus } from './OrderCard';
import OrderItem from './OrderItem';
import OrderActions from './OrderActions';

export interface OrderItemData {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image?: string; 
}

export interface OrderAccordionProps {
  order: {
    id: string;
    orderNumber: string;
    restaurantName: string;
    orderDate: string;
    status: OrderStatus;
    paymentMethod: string;
    deliveryAddress: string;
    items: OrderItemData[];
    deliveryCharge?: number;
    tax?: number;
    // Fix: Make these optional here so the component can accept the refactored data model directly
    total?: number;
    itemCount?: number;
  };
  onReorder: () => void;
  onDownloadInvoice: () => void;
  onShareInvoice: () => void;
}

const OrderAccordion = ({
  order,
  onReorder,
  onDownloadInvoice,
  onShareInvoice,
}: OrderAccordionProps) => {
  const [expanded, setExpanded] = useState(false);

  const toggleAccordion = () => {
    LayoutAnimation.configureNext(
      LayoutAnimation.Presets.easeInEaseOut,
    );
    setExpanded(prev => !prev);
  };

  // Fix: Compute layout variables dynamically if they are missing from raw items data
  const computedItemCount = order.itemCount ?? order.items.reduce((sum, i) => sum + i.quantity, 0);
  const computedSubtotal = order.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const computedTotal = order.total ?? (computedSubtotal + (order.deliveryCharge ?? 0) + (order.tax ?? 0));

  return (
    <View style={styles.container}>
      <OrderCard
        expanded={expanded}
        orderNumber={order.orderNumber}
        restaurantName={order.restaurantName}
        orderDate={order.orderDate}
        status={order.status}
        total={computedTotal}
        itemCount={computedItemCount}
        onPress={toggleAccordion}
      />

      {expanded && (
        <View style={styles.content}>
          <View style={styles.section}>
            {order.items.map(item => (
              <OrderItem
                key={item.id}
                name={item.name}
                quantity={item.quantity}
                price={item.price}
                image={item.image} 
              />
            ))}
          </View>

          <View style={styles.divider} />

          <View style={styles.section}>
            <OrderItem
              label="Payment"
              value={order.paymentMethod}
            />

            <OrderItem
              label="Delivery Address"
              value={order.deliveryAddress}
              multiline
            />
          </View>

          <View style={styles.divider} />

          <OrderActions
            onReorder={onReorder}
            onDownloadInvoice={onDownloadInvoice}
            onShareInvoice={onShareInvoice}
          />
        </View>
      )}
    </View>
  );
};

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
