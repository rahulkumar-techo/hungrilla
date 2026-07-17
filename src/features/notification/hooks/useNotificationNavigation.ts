import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';

import { NotificationType } from '../services/notification.types';
import { mapNotificationResponse } from '../utils/notificationMapper';

// This hook handles deep-link navigation when a user taps a notification. 
// It works for cold start, background, and foreground notification taps. 

export const useNotificationNavigation = () => {
  useEffect(() => {
    const navigate = (
      data: ReturnType<typeof mapNotificationResponse>,
    ) => {
      if (data.screen) {
        router.push({
          pathname: data.screen as never,
          params: data.params as never,
        });

        return;
      }

      switch (data.type) {
        case NotificationType.NEW_ORDER:
        case NotificationType.ORDER_ACCEPTED:
        case NotificationType.ORDER_PREPARING:
        case NotificationType.DRIVER_ASSIGNED:
        case NotificationType.DRIVER_NEARBY:
        case NotificationType.ORDER_PICKED_UP:
        case NotificationType.ORDER_DELIVERED:
        case NotificationType.ORDER_CANCELLED:
          if (data.orderId) {
            router.push(`/orders/${data.orderId}` as any);
          }
          break;

        case NotificationType.INVOICE_READY:
          if (data.invoiceId) {
            router.push(`/orders/invoice/${data.invoiceId}` as any);
          }
          break;

        case NotificationType.PAYMENT_RECEIVED:
        case NotificationType.PAYMENT_FAILED:
        case NotificationType.REFUND_PROCESSED:
          router.push('/payment' as any);
          break;

        case NotificationType.PROMOTION:
          router.push('/' as any);
          break;

        default:
          router.push('/notifications');
      }
    };

    const subscription =
      Notifications.addNotificationResponseReceivedListener(
        response => {
          navigate(mapNotificationResponse(response));
        },
      );

    Notifications.getLastNotificationResponseAsync()
      .then(response => {
        if (response) {
          navigate(mapNotificationResponse(response));
        }
      })
      .catch(console.error);

    return () => {
      subscription.remove();
    };
  }, []);
};