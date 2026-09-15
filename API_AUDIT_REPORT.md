# 🔍 Hungrilla Complete API Audit Report

**Date:** March 2026  
**Environment Base URL:** `process.env.EXPO_PUBLIC_API_URL` (`https://bnservice.online/api`)  
**WebSocket URL:** `process.env.EXPO_PUBLIC_SOCKET_URL` (`https://bnservice.online`)  
**Audit Scope:** 100% of all API clients, endpoints, hooks, state integrations, mocks/fallbacks, and external services.

---

## 📊 Executive Summary

| Category | Total Endpoints | ✅ Working / Active | ⚠️ Partial / Mock Fallback | ❌ Not Connected / Disabled |
| :--- | :---: | :---: | :---: | :---: |
| **Authentication & Profile** | 7 | 7 | 0 | 0 |
| **Checkout & Bill Calculation** | 2 | 2 | 0 | 0 |
| **Payment Gateway & Refunds** | 3 | 2 | 1 *(Gateway simulated)* | 0 |
| **Orders & Tracking** | 15 | 15 | 0 | 0 |
| **Menus & Variants** | 7 | 7 | 0 | 0 |
| **Offers & Coupons** | 4 | 4 | 0 | 0 |
| **Users, Address & Favorites** | 11 | 11 | 0 | 0 |
| **Restaurant, Explore & Search** | 4 | 3 | 1 *(Item text search uses local dummy)* | 0 |
| **Reviews & Ratings** | 4 | 4 | 0 | 0 |
| **Notifications Service** | 10 | 0 | 0 | 10 *(UI uses dummy, API commented/unconnected)* |
| **External Third-Party APIs** | 3 | 3 | 0 | 0 |
| **Real-time WebSockets** | 1 | 1 | 0 | 0 |
| **TOTAL** | **71** | **59** | **2** | **10** |

---

## 📑 Complete API Inventory & Status Table

### 1. 💳 Payment & Checkout APIs

| # | Method | Endpoint / Function | Client Function | UI / Hook Integration | Working Status | Notes & Audit Findings |
|---|---|---|---|---|---|---|
| 1 | `POST` | `/api/checkout/calculate-bill` | `checkoutApi.calculateBill` | `useCalculateBillQuery`, `usePayment`, `OrderSummary.tsx`, `Cart` | ✅ **Working & UI-Integrated** | Computes CGST/SGST taxes, packaging, delivery fee, surge, discounts in real time with live UI updates. |
| 2 | `POST` | `/api/checkout/cart-validate` | `checkoutApi.validateCart` | `useOrderPayloadBuilder.validateCartStock`, `usePayment` | ✅ **Working & UI-Integrated** | Validates item stock & availability before order placement with graceful fallback. |
| 3 | `GET` | `/api/payments/methods` | `paymentsApi.getPaymentMethods` | `usePaymentMethodsQuery`, `PaymentMethodBottomSheet`, `SavedPaymentMethods.screen` | ✅ **Working & UI-Integrated** | Fetches payment channels (UPI, Cards, Netbanking, COD) with active discounts and renders in bottom sheet. |
| 4 | `POST` | `/api/payments/razorpay/refund` | `paymentsApi.processRazorpayRefund` | Triggered on order cancellation | ✅ **Working** | Triggers automated/manual Razorpay refund. |
| 5 | `Client` | `processGatewayPayment` | `gateway.service.ts` | `usePayment.handlePlaceOrder` | ⚠️ **Simulated** | Client simulation timer (`1200ms`) in place; real Razorpay native SDK checkout trigger not yet wired. |

---

### 2. 📦 Orders & Real-time Tracking APIs

| # | Method | Endpoint / Function | Client Function | UI / Hook Integration | Working Status | Notes & Audit Findings |
|---|---|---|---|---|---|---|
| 6 | `POST` | `/api/orders` | `orderApi.createOrder` | `useCreateOrder`, `usePayment` | ✅ **Working** | Places order with items, pricing, address, coordinates. |
| 7 | `GET` | `/api/orders/user/:userId` | `orderApi.getUserOrders` | `useUserOrders`, `useOrderHistory`, `(tabs)/orders` | ✅ **Working** | Fetches customer's active and past order history. |
| 8 | `GET` | `/api/orders/:id` | `orderApi.getOrder` | `useOrderDetail`, `CustomerOrderTrackingScreen` | ✅ **Working** | Fetches live order status, coordinates, ETA. |
| 9 | `POST` | `/api/orders/:id/cancel` | `orderApi.cancelOrder` | `useCancelOrder`, `CustomerOrderTrackingScreen` | ✅ **Working** | Cancels order with reason and initiates refund. |
| 10 | `POST` | `/api/orders/:id/reorder` | `orderApi.reorder` | `useReorder`, `CustomerOrderTrackingScreen` | ✅ **Working** | 1-click reorder with stock availability verification. |
| 11 | `GET` | `/api/orders/:id/invoice` | `orderApi.getOrderInvoice` | `useOrderInvoice`, `Invoice.tsx` | ✅ **Working** | Generates GST-compliant customer tax invoice. |
| 12 | `PATCH` | `/api/orders/:id/instructions` | `orderApi.updateDeliveryInstructions` | `useUpdateDeliveryInstructions` | ✅ **Working** | Updates drop-off and delivery instructions. |
| 13 | `GET` | `/api/orders/partner/:partnerId` | `orderApi.getPartnerOrders` | `usePartnerOrders` | ✅ **Working** | Partner order queue retrieval. |
| 14 | `PATCH` | `/api/orders/:id/status` | `orderApi.updateOrderStatus` | `useUpdateOrderStatus` | ✅ **Working** | Updates order status (`placed` -> `preparing` -> `out_for_delivery` -> `delivered`). |
| 15 | `PATCH` | `/api/orders/:id/payment` | `orderApi.updatePaymentStatus` | `useUpdatePaymentStatus` | ✅ **Working** | Updates payment status (`pending`, `paid`, `failed`, `refunded`). |
| 16 | `PATCH` | `/api/orders/:id/assign` | `orderApi.assignOrder` | `useAssignOrder` | ✅ **Working** | Assigns order to rider. |
| 17 | `PATCH` | `/api/orders/:id/unassign` | `orderApi.unassignOrder` | `useUnassignOrder` | ✅ **Working** | Unassigns order from rider. |
| 18 | `PATCH` | `/api/orders/:id/location` | `orderApi.updateOrderLocation` | `useUpdateOrderLocation` | ✅ **Working** | Updates rider GPS location via REST fallback. |
| 19 | `POST` | `/api/orders/:id/delivery-verification/request` | `orderApi.requestDeliveryVerification` | `useRequestDeliveryVerification` | ✅ **Working** | Generates delivery OTP. |
| 20 | `POST` | `/api/orders/:id/delivery-verification/confirm` | `orderApi.confirmDelivery` | `useConfirmDelivery` | ✅ **Working** | Confirms delivery via OTP verification. |

---

### 3. 🔐 Authentication & Security APIs

| # | Method | Endpoint / Function | Client Function | UI / Hook Integration | Working Status | Notes & Audit Findings |
|---|---|---|---|---|---|---|
| 21 | `POST` | `/api/auth/login` | `authApi.login` | `useLogin`, `(auth)/login` | ✅ **Working** | Authenticates customer credentials, returns JWT tokens and profile. |
| 22 | `POST` | `/api/auth/signup` | `authApi.register` | `useRegister`, `(auth)/signup` | ✅ **Working** | Registers new customer account. |
| 23 | `POST` | `/api/auth/refresh` | `authApi.refresh` | `client.ts` Axios Interceptor, `useRefresh` | ✅ **Working** | Automatic transparent token rotation on 401 with concurrency lock and cooldown. |
| 24 | `GET` | `/api/auth/me` | `authApi.me` | `useMe`, App bootstrap | ✅ **Working** | Retrieves active session user profile. |
| 25 | `POST` | `/api/auth/logout` | `authApi.logout` | `useLogout`, Profile Screen | ✅ **Working** | Revokes tokens, clears Zustand store and secure storage. |
| 26 | `POST` | `/api/auth/password/reset-request` | `authApi.requestPasswordReset` | `useRequestPasswordReset`, `ForgotPasswordScreen` | ✅ **Working** | Dispatches OTP to registered phone/email. |
| 27 | `POST` | `/api/auth/password/reset` | `authApi.resetPassword` | `useResetPassword`, `ForgotPasswordScreen` | ✅ **Working** | Verifies OTP and resets account password. |

---

### 4. 🍔 Menus & Catalog APIs

| # | Method | Endpoint / Function | Client Function | UI / Hook Integration | Working Status | Notes & Audit Findings |
|---|---|---|---|---|---|---|
| 28 | `GET` | `/api/menu` | `menuApi.getMenus` | `useMenus`, `(tabs)/home` | ✅ **Working** | Fetches global menu items. |
| 29 | `GET` | `/api/menu/:id` | `menuApi.getMenu` | `useMenu`, `app/menu/[id].tsx` | ✅ **Working** | Retrieves single dish details. |
| 30 | `GET` | `/api/menu/:id/variants` | `menuApi.getMenuVariants` | `useMenuVariants`, `ItemVariantsBottomSheet` | ✅ **Working** | Fetches sizes, crusts, toppings and addons. |
| 31 | `GET` | `/api/categories` | `menuApi.getMenuCategories` | `useMenusCategories`, `CategorySlider` | ✅ **Working** | Fetches dynamic menu category list. |
| 32 | `POST` | `/api/menu` | `menuApi.createMenu` | `useCreateMenu` (Admin/Vendor) | ✅ **Working** | Creates a new menu item. |
| 33 | `PATCH` | `/api/menu/:id` | `menuApi.updateMenu` | `useUpdateMenu` (Admin/Vendor) | ✅ **Working** | Updates existing menu item. |
| 34 | `DELETE` | `/api/menu/:id` | `menuApi.deleteMenu` | `useDeleteMenu` (Admin/Vendor) | ✅ **Working** | Deletes a menu item. |

---

### 5. 🎟️ Offers & Coupons APIs

| # | Method | Endpoint / Function | Client Function | UI / Hook Integration | Working Status | Notes & Audit Findings |
|---|---|---|---|---|---|---|
| 35 | `GET` | `/api/offers/active` | `offerApi.activeOffers` | `useOffers`, `offers.tsx` | ✅ **Working** | Retrieves active promotional banner offers. |
| 36 | `POST` | `/api/coupons/validate` | `offerApi.validateCoupon` | `useCheckCouponValidation`, `useValidateCoupon` | ✅ **Working** | Validates coupon code and calculates discount. |
| 37 | `POST` | `/api/coupons/apply` | `offerApi.applyCoupon` | `offerApi.applyCoupon` | ✅ **Working** | Applies coupon to checkout session. |
| 38 | `GET` | `/api/coupons/available` | `offerApi.getCoupons` | `useCoupons`, `AddCoupon.tsx` | ✅ **Working** | Lists available coupons for specific restaurant and subtotal. |

---

### 6. 👤 Users, Addresses & Favorites APIs

| # | Method | Endpoint / Function | Client Function | UI / Hook Integration | Working Status | Notes & Audit Findings |
|---|---|---|---|---|---|---|
| 39 | `GET` | `/api/users` | `usersApi.getAllUsers` | `useAllUsers` (Admin) | ✅ **Working** | Admin user list retrieval. |
| 40 | `PATCH` | `/api/users/:id/location` | `usersApi.updateLocation` | `useUpdateLocation`, `Usecustomerlocation.ts` | ✅ **Working** | Syncs device GPS coordinates to customer profile. |
| 41 | `GET` | `/api/users/:id/addresses` | `usersApi.getUserAddresses` | `useUserAddresses`, `addresses/index.tsx` | ✅ **Working** | Fetches all saved delivery addresses. |
| 42 | `POST` | `/api/users/:id/addresses` | `usersApi.addUserAddress` | `useAddUserAddress`, `useAddressForm` | ✅ **Working** | Saves a new delivery address with coordinates. |
| 43 | `PATCH` | `/api/users/:userId/addresses/:addressId` | `usersApi.updateUserAddress` | `useUpdateUserAddress`, `useAddressForm` | ✅ **Working** | Modifies existing address details. |
| 44 | `PATCH` | `/api/users/:userId/addresses/:addressId/default` | `usersApi.setDefaultAddress` | `useSetDefaultAddress`, Address Selector | ✅ **Working** | Sets default primary address for checkout. |
| 45 | `DELETE` | `/api/users/:id/addresses/:addressId` | `usersApi.deleteUserAddress` | `useDeleteUserAddress`, Address List | ✅ **Working** | Deletes saved address. |
| 46 | `DELETE` | `/api/users/:id/account` | `usersApi.deleteAccount` | `useDeleteAccount`, Profile Settings | ✅ **Working** | App Store / Play Store mandatory account and PII deletion. |
| 47 | `GET` | `/api/users/:id/favorites` | `usersApi.getUserFavorites` | `useUserFavorites`, Favorites list | ✅ **Working** | Fetches bookmarked restaurants. |
| 48 | `POST` | `/api/users/:id/favorites` | `usersApi.addUserFavorite` | `useAddUserFavorite`, Heart button | ✅ **Working** | Adds restaurant to bookmarks. |
| 49 | `DELETE` | `/api/users/:id/favorites/:restaurantId` | `usersApi.deleteUserFavorite` | `useDeleteUserFavorite`, Heart button | ✅ **Working** | Removes restaurant from bookmarks. |

---

### 7. 🏪 Restaurants, Explore & Search APIs

| # | Method | Endpoint / Function | Client Function | UI / Hook Integration | Working Status | Notes & Audit Findings |
|---|---|---|---|---|---|---|
| 50 | `GET` | `/api/restaurants` | `exploreApi.getAllRestaurants`, `searchApi.searchRestaurants` | `useRestaurants`, `explore.tsx`, `search.tsx` | ✅ **Working** | Filters restaurants by `cityId` and `isOpen`. |
| 51 | `GET` | `/api/restaurants/:id` | `restaurantApi.getRestaurantDetails` | `useRestaurantDetails`, Restaurant screen | ✅ **Working** | Fetches restaurant metadata, timings, delivery radius. |
| 52 | `GET` | `/api/menu/branch/:id` | `restaurantApi.getResaurantBasedMenus`, `searchApi.getMenuByBranchId` | `useRestaurantMenus`, `useMenuByBranch` | ✅ **Working** | Fetches menu items belonging to a specific restaurant branch. |
| 53 | `Client` | Local item search | `searchApi.searchItems` | `useSearchItems`, `search.tsx` | ⚠️ **Fallback** | Searches against local `dummyMenusResponse` because backend has no direct item text search endpoint. |

---

### 8. ⭐ Reviews & Ratings APIs

| # | Method | Endpoint / Function | Client Function | UI / Hook Integration | Working Status | Notes & Audit Findings |
|---|---|---|---|---|---|---|
| 54 | `POST` | `/api/reviews` | `ReviewApi.submitReview` | `useSubmitReview`, Rating Modal | ✅ **Working** | Submits restaurant, food & delivery ratings and review text. |
| 55 | `GET` | `/api/restaurants/:id/reviews` | `ReviewApi.getRestaurantReviews` | `useRestaurantReviews`, Restaurant details | ✅ **Working** | Fetches public reviews for a restaurant. |
| 56 | `GET` | `/api/reviews` | `ReviewApi.getFilteredReviews` | `useFilteredReviews`, `reviews.tsx` | ✅ **Working** | Admin/Staff filtered reviews by tab & report status. |
| 57 | `PATCH` | `/api/reviews/:id/report` | `ReviewApi.reportAbuse` | `useReportAbuse`, Review card report button | ✅ **Working** | Flags abusive or inappropriate reviews. |

---

### 9. 🔔 Notifications & Device Service (❌ Audit Alert)

| # | Method | Endpoint / Function | Client Function | UI / Hook Integration | Working Status | Notes & Audit Findings |
|---|---|---|---|---|---|---|
| 58 | `POST` | `/api/notifications/register-device` | `notificationService.registerDevice` | Notification bootstrap | ❌ **Disabled** | `api.post` call is currently commented out in `notification.service.ts` line 20-22. |
| 59 | `DELETE` | `/api/notifications/register-device` | `notificationService.unregisterDevice` | Unregister hook | ❌ **Unconnected** | Method exists in service but is never called by UI. |
| 60 | `GET` | `/api/notifications` | `notificationService.getNotifications` | `notifications.tsx` | ❌ **Unconnected** | `notifications.tsx` renders static dummy data from `dummy/notifications` instead of calling this API. |
| 61 | `GET` | `/api/notifications/unread-count` | `notificationService.getUnreadCount` | Header badge | ❌ **Unconnected** | Method exists in service but is not bound to the header badge. |
| 62 | `PATCH` | `/api/notifications/:id/read` | `notificationService.markAsRead` | Notification item click | ❌ **Unconnected** | Not called when user taps notification card. |
| 63 | `PATCH` | `/api/notifications/read-all` | `notificationService.markAllAsRead` | Header "Mark all read" | ❌ **Unconnected** | Not called by `NotificationHeader`. |
| 64 | `DELETE` | `/api/notifications/:id` | `notificationService.deleteNotification` | Swipe to delete | ❌ **Unconnected** | Not called on notification dismiss. |
| 65 | `DELETE` | `/api/notifications` | `notificationService.clearNotifications` | Clear all button | ❌ **Unconnected** | Not called from UI. |
| 66 | `GET` | `/api/notifications/preferences` | `notificationService.getPreferences` | Settings screen | ❌ **Unconnected** | Method defined but no preferences screen calls it. |
| 67 | `PUT` | `/api/notifications/preferences` | `notificationService.updatePreferences` | Settings toggle | ❌ **Unconnected** | Method defined but no preferences screen calls it. |

---

### 10. 🌐 External Third-Party APIs & Real-time WebSockets

| # | Type | External Service / Endpoint | Implementation Location | Working Status | Notes & Audit Findings |
|---|---|---|---|---|---|
| 68 | `GET` | `https://api.open-meteo.com/v1/forecast` | `useHungrillaWeather.ts` | ✅ **Working** | Fetches live weather (temperature, rain, storm) to customize home food banners. |
| 69 | `GET` | `https://api.qrserver.com/v1/create-qr-code/` | `invoice-template.ts` | ✅ **Working** | Generates dynamic QR code for tax invoices. |
| 70 | `GET` | `https://staticmap.openstreetmap.de/staticmap.php` | `invoice-template.ts` | ✅ **Working** | Generates static map route snapshot for printed invoice PDF. |
| 71 | `WSS` | `Socket.IO` (`/socket.io`) | `socket.ts`, `useOrderLifecycle.ts` | ✅ **Working** | Handles real-time order status updates and driver GPS tracking. |

---

## 📌 Critical Recommendations

1. **Activate Notification APIs in UI:**
   - In `src/features/notification/services/notification.service.ts`, uncomment `api.post('/notifications/register-device', { token })`.
   - In `src/app/notifications.tsx`, replace the static `notifications` import from `../../dummy/notifications` with a `useQuery` calling `notificationService.getNotifications()`.

2. **Payment Gateway SDK Integration:**
   - In `src/features/payment/services/gateway.service.ts`, connect native payment SDK (e.g. `react-native-razorpay` or custom WebView intent) to replace the `1200ms` simulation when going to production.

3. **Item Search Backend Endpoint:**
   - Create a backend endpoint `GET /api/menu/search?q=...` to replace the local fallback filter in `searchApi.searchItems`.
