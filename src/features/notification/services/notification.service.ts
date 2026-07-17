import {api} from '@/apis/client';

// This service communicates with your backend while using expo.service.ts to obtain the Expo push token.
//  It does not contain any UI logic.

// This service is intentionally generic, 
// so it works for the Customer, Restaurant, 
// and Delivery apps without modification.

import { expoNotificationService } from './expo.service';
import {
  AppNotification,
  NotificationPreferences,
} from './notification.types';

class NotificationService {
  async registerDevice() {
    const token = await expoNotificationService.initialize();

    if (!token) return null;

    // await api.post('/notifications/register-device', {
    //   token,
    // });

    return token;
  }

  async unregisterDevice() {
    await api.delete('/notifications/register-device');
  }

  async getNotifications() {
    const { data } = await api.get<AppNotification[]>(
      '/notifications',
    );

    return data;
  }

  async getUnreadCount() {
    const { data } = await api.get<{
      unreadCount: number;
    }>('/notifications/unread-count');

    return data.unreadCount;
  }

  async markAsRead(id: string) {
    await api.patch(`/notifications/${id}/read`);
  }

  async markAllAsRead() {
    await api.patch('/notifications/read-all');
  }

  async deleteNotification(id: string) {
    await api.delete(`/notifications/${id}`);
  }

  async clearNotifications() {
    await api.delete('/notifications');
  }

  async getPreferences() {
    const { data } =
      await api.get<NotificationPreferences>(
        '/notifications/preferences',
      );

    return data;
  }

  async updatePreferences(
    preferences: NotificationPreferences,
  ) {
    const { data } =
      await api.put<NotificationPreferences>(
        '/notifications/preferences',
        preferences,
      );

    return data;
  }
}

export const notificationService =
  new NotificationService();

//   usage example
/*
POST   /notifications/register-device
DELETE /notifications/register-device

GET    /notifications
GET    /notifications/unread-count

PATCH  /notifications/:id/read
PATCH  /notifications/read-all

DELETE /notifications/:id
DELETE /notifications

GET    /notifications/preferences
PUT    /notifications/preferences
*/ 