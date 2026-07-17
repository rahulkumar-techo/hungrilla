
# Production Flow:

[Push-notifications Docs](https://docs.expo.dev/push-notifications/fcm-credentials/)

## Notification Flow

| Event           | Notification                      |
| --------------- | --------------------------------- |
| Order Accepted  | ✅ Restaurant accepted your order  |
| Food Preparing  | 👨‍🍳 Your food is being prepared |
| Driver Assigned | 🛵 Rahul is delivering your order |
| Driver Nearby   | 📍 Driver is arriving             |
| Order Delivered | 🎉 Enjoy your meal                |
| Invoice Ready   | 📄 Invoice downloaded             |




## 🛵 Delivery

| Event             | Notification            |
| ----------------- | ----------------------- |
| New Delivery      | 📦 New delivery request |
| Customer Called   | 📞 Customer is calling  |
| Order Cancelled   | ❌ Delivery cancelled    |
| Payment Completed | 💰 Delivery completed   |




## 🍴 Restaurant

| Event            | Notification               |
| ---------------- | -------------------------- |
| New Order        | 🔔 New order #1234         |
| Order Cancelled  | ❌ Customer cancelled order |
| Driver Assigned  | 🛵 Driver assigned         |
| Payment Received | 💰 ₹560 received           |

```

Customer places order
        │
        ▼
Backend creates order
        │
        ├──► Restaurant Notification
        │
        ├──► Driver Notification
        │
        └──► Customer Notification

```    
### The complete flow :

```
Backend
   │
   ▼
Expo Push Service
   │
   ▼
Device receives notification
   │
   ├──────────────► useNotificationListener
   │                     │
   │                     ▼
   │              Zustand Store
   │                     │
   │                     ▼
   │             Notification Screen
   │
   └──────────────► User taps notification
                         │
                         ▼
              useNotificationNavigation
                         │
                         ▼
                 Correct Screen Opens

```