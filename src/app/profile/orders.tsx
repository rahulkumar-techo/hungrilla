import React, { useCallback } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';

import Screen from '@/components/layout/Screen';
import ScreenHeader from '@/features/profile/components/ScreenHeader';

import CurrentOrderCard from '@/features/order/components/CurrentOrderCard';
import OrderAccordion from '@/features/order/components/OrderAccordion';

import { useCart } from '@/store/cart.store';
import { useInvoiceGenerator } from '@/hooks/useInvoiceGenerator';

import { theme } from '@/themes';
import { buildInvoice, currentOrder, orders } from '../../../dummy/order';

const Orders = () => {
  const router = useRouter();
  const { share, download } = useInvoiceGenerator();
  const addItem = useCart(s => s.addItem);
  const clearCart = useCart(s => s.clearCart);

  const handleTrackOrder = useCallback(() => {
    console.log('Track Order');
  }, []);

  const handleReorder = useCallback(
    (orderId: string) => {
      const order = orders.find(o => o.id === orderId);
      if (!order) return;

      clearCart();
      order.items.forEach(item => {
        addItem({
          id: item.id,
          name: item.name,
          price: item.price,
          restaurantId: order.id,
          restaurantName: order.restaurantName,
        });
      });

      router.push('/(tabs)/cart');
    },
    [addItem, clearCart, router],
  );

  const handleDownloadInvoice = useCallback(
    async (orderId: string) => {
      const order = orders.find(o => o.id === orderId);
      if (!order) return;

      try {
        const result = await download(buildInvoice(order));

        if (result.status === 'saved') {
          Alert.alert('Invoice Downloaded', 'The invoice was saved to the folder you selected.');
        }
      } catch (e) {
        console.error(e);
        Alert.alert('Error', 'Failed to download invoice');
      }
    },
    [download],
  );

  const handleShareInvoice = useCallback(
    async (orderId: string) => {
      const order = orders.find(o => o.id === orderId);
      if (!order) return;

      try {
        await share(buildInvoice(order));
      } catch (e) {
        console.error(e);
        Alert.alert('Error', 'Failed to share invoice');
      }
    },
    [share],
  );

  return (
    <Screen>
      <ScreenHeader title="Orders" />

      <FlashList
        data={orders}
        // estimatedItemSize={165} // Restored value to maximize scroll performance and prevent layout jumps
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {currentOrder && (
              <>
                <Text style={styles.sectionTitle}>Current Order</Text>
                <CurrentOrderCard
                  restaurantName={currentOrder.restaurantName}
                  orderNumber={currentOrder.orderNumber}
                  eta={currentOrder.eta}
                  status={currentOrder.status}
                  onTrackOrder={handleTrackOrder}
                />
              </>
            )}
            <Text style={styles.sectionTitle}>Order History</Text>
          </>
        }
        renderItem={({ item }) => (
          <OrderAccordion
            order={item}
            onReorder={() => handleReorder(item.id)}
            onDownloadInvoice={() => handleDownloadInvoice(item.id)}
            onShareInvoice={() => handleShareInvoice(item.id)}
          />
        )}
        keyExtractor={item => item.id}
      />
    </Screen>
  );
};

export default Orders;

const styles = StyleSheet.create({
  contentContainer: {
    padding: theme.spacing[4],
    paddingBottom: theme.spacing[12],
  },
  sectionTitle: {
    marginBottom: theme.spacing[3],
    marginTop: theme.spacing[4] || 16, 
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors?.text?.primary || '#000000',
  },
});
