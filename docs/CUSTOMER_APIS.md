# 📱 Hungrilla Customer App — Complete API Documentation

> **Single Source of Truth** for all REST APIs, real-time events, and third-party integrations utilized by the **Hungrilla Customer Mobile Application**.  
> **Exclusions:** All Notifications, Rider (Delivery Partner), Vendor, and Admin endpoints have been strictly removed.

---

## 📊 1. Executive Summary & Status Metrics

| Status Category | Count | Description |
| :--- | :---: | :--- |
| 🟢 **Working & Testable** | **22** | Actively covered by automated unit & integration test suites ([`src/test/customer-apis.test.ts`](file:///e:/hungrilla/src/test/customer-apis.test.ts)). |
| 🚀 **Implemented in App** | **42** | Fully wired to UI screens, React Query hooks, and Zustand state stores. |
| ⚠️ **Partial / Simulated** | **2** | Working via client fallback or simulated flow (Razorpay SDK timer, local item search). |
| ⏳ **Missing Backend Endpoints** | **2** | Endpoints needed by app features but not yet implemented on the server. |
| 🚫 **Excluded / Removed** | **27** | Notification APIs (10), Rider endpoints (8), and Admin/Vendor management endpoints (9). |

---

## 🌐 2. Environment & Base Configuration

### Configuration Variables
```env
EXPO_PUBLIC_API_URL=https://hungrilla.com/api
EXPO_PUBLIC_SOCKET_URL=https://hungrilla.com
```

### Standard Request Headers
```http
Authorization: Bearer <customer_jwt_token>
Content-Type: application/json
```

---

## 🟢 3. Working & Testable Customer APIs (Passing Test Suite)

All 22 endpoints below are directly tested and verified in [`src/test/customer-apis.test.ts`](file:///e:/hungrilla/src/test/customer-apis.test.ts):

| # | Method | Endpoint | Client Function | Test Suite Verification |
|---|---|---|---|---|
| 1 | `POST` | `/checkout/calculate-bill` | `checkoutApi.calculateBill` | Computes CGST/SGST taxes, packaging, delivery fee, surge, discounts in real time. |
| 2 | `POST` | `/checkout/cart-validate` | `checkoutApi.validateCart` | Verifies real-time item availability and stock before order placement. |
| 3 | `GET` | `/orders/:id` | `orderApi.getOrder` | Fetches live customer order tracking status, ETA, and details. |
| 4 | `POST` | `/orders/:id/cancel` | `orderApi.cancelOrder` | Cancels order with cancellation reason and triggers refund. |
| 5 | `POST` | `/orders/:id/reorder` | `orderApi.reorder` | 1-click reorder verifying availability of past items. |
| 6 | `GET` | `/orders/:id/invoice` | `orderApi.getOrderInvoice` | Retrieves GST-compliant customer invoice details. |
| 7 | `PATCH` | `/orders/:id/instructions` | `orderApi.updateDeliveryInstructions` | Updates drop-off notes and contactless delivery flags. |
| 8 | `GET` | `/orders/:id/tracking-route` | `orderApi.getTrackingRoute` | Returns partner, restaurant pickup, and drop coordinates for live route rendering. |
| 9 | `GET` | `/menu/:id/variants` | `menuApi.getMenuVariants` | Fetches item sizes, crusts, toppings, and paid add-on groups. |
| 10 | `GET` | `/offers/active` | `offerApi.activeOffers` | Fetches active banner discounts and promotional deals. |
| 11 | `POST` | `/coupons/validate` | `offerApi.validateCoupon` | Validates coupon minimum cart threshold and discount amount. |
| 12 | `POST` | `/coupons/apply` | `offerApi.applyCoupon` | Applies discount coupon to active checkout session. |
| 13 | `GET` | `/payments/methods` | `paymentsApi.getPaymentMethods` | Returns enabled customer payment modes (UPI, Cards, Netbanking, COD). |
| 14 | `POST` | `/payments/razorpay/refund` | `paymentsApi.processRazorpayRefund` | Dispatches automated Razorpay refund upon order cancellation. |
| 15 | `PATCH` | `/users/:userId/addresses/:addressId` | `usersApi.updateUserAddress` | Updates existing saved customer delivery address. |
| 16 | `PATCH` | `/users/:userId/addresses/:addressId/default` | `usersApi.setDefaultAddress` | Sets primary default address for checkout. |
| 17 | `DELETE` | `/users/:id/account` | `usersApi.deleteAccount` | App Store/Play Store compliant account and PII deletion. |
| 18 | `POST` | `/reviews` | `ReviewApi.submitReview` | Submits overall, food quality, and delivery partner ratings. |
| 19 | `GET` | `/restaurants/:id/reviews` | `ReviewApi.getRestaurantReviews` | Retrieves public customer reviews for a restaurant. |
| 20 | `GET` | `/restaurants/:id` | `restaurantApi.getRestaurantDetails` | Retrieves restaurant metadata, delivery radius, and timings. |
| 21 | `GET` | `/menu/branch/:id` | `restaurantApi.getResaurantBasedMenus` | Retrieves catalog menu items specific to a restaurant branch. |
| 22 | `GET` | `/restaurants` | `searchApi.searchRestaurants` | Filters and searches active restaurants by city and open status. |

---

## 🚀 4. Implemented in Customer App (End-to-End Wired)

The endpoints below are actively wired into UI screens, hooks, and stores:

### 4.1 🔐 Authentication & Session
- `POST /api/auth/login` (`authApi.login`): Customer phone/username login, returns JWT access and refresh tokens. Wired in `src/app/(auth)/login.tsx`.
- `POST /api/auth/signup` (`authApi.register`): New customer registration. Wired in `src/app/(auth)/signup.tsx`.
- `POST /api/auth/refresh` (`authApi.refresh`): Transparent token rotation invoked by Axios interceptor on 401 with concurrency lock.
- `GET /api/auth/me` (`authApi.me`): Active session hydration on app launch (`hydrateSession`).
- `POST /api/auth/logout` (`authApi.logout`): Revokes session tokens and clears Zustand state + SecureStore.
- `POST /api/auth/password/reset-request` (`authApi.requestPasswordReset`): Sends OTP for password reset.
- `POST /api/auth/password/reset` (`authApi.resetPassword`): Verifies OTP and updates customer password.

### 4.2 🍔 Menus & Restaurant Discovery
- `GET /api/menu` (`menuApi.getMenus`): Fetches global catalog items on home screen (`src/app/(tabs)/home.tsx`).
- `GET /api/menu/:id` (`menuApi.getMenu`): Single item detail modal & quantity stepper (`src/app/menu/[id].tsx`).
- `GET /api/menu/:id/variants` (`menuApi.getMenuVariants`): Customization sheet for sizes, crusts, add-on groups.
- `GET /api/categories` (`menuApi.getMenuCategories`): Category slider chips (`src/components/sliders/CategorySlider.tsx`).
- `GET /api/restaurants` (`exploreApi.getAllRestaurants`, `searchApi.searchRestaurants`): Browse restaurants on explore and search tabs.
- `GET /api/restaurants/:id` (`restaurantApi.getRestaurantDetails`): Restaurant header, rating badges, delivery times.
- `GET /api/menu/branch/:id` (`restaurantApi.getResaurantBasedMenus`): Branch menu catalog with category grouping.

### 4.3 🛒 Cart & Dynamic Checkout
- `POST /api/checkout/calculate-bill` (`checkoutApi.calculateBill`): Live recalculation of taxes (CGST/SGST), delivery fees, packaging charges, surge, tip, and coupon discounts on any cart mutation.
- `POST /api/checkout/cart-validate` (`checkoutApi.validateCart`): Stock validation prior to payment sheet presentation.

### 4.4 📦 Customer Orders & Real-Time Tracking
- `POST /api/orders` (`orderApi.createOrder`): Dispatches customer order with items, restaurant ID, and delivery address.
- `GET /api/orders/user/:userId` (`orderApi.getUserOrders`): Populates customer order history (`src/app/(tabs)/orders/index.tsx`).
- `GET /api/orders/:id` (`orderApi.getOrder`): Real-time order tracking state in `CustomerOrderTrackingScreen.tsx`.
- `GET /api/orders/:id/tracking-route` (`orderApi.getTrackingRoute`): Live driver GPS coordinates and route waypoints for map view.
- `POST /api/orders/:id/cancel` (`orderApi.cancelOrder`): Allows cancellation when order is in `placed` / `confirmed` state.
- `POST /api/orders/:id/reorder` (`orderApi.reorder`): 1-click reorder checking current dish availability.
- `GET /api/orders/:id/invoice` (`orderApi.getOrderInvoice`): Generates PDF/printable GST customer invoice.
- `PATCH /api/orders/:id/instructions` (`orderApi.updateDeliveryInstructions`): Saves drop-off and packaging instructions.

### 4.5 📍 Addresses & Profile
- `GET /api/users/:id/addresses` (`usersApi.getUserAddresses`): Saved address list (`src/app/addresses/index.tsx`).
- `POST /api/users/:id/addresses` (`usersApi.addUserAddress`): Creates new delivery address with GPS latitude/longitude.
- `PATCH /api/users/:userId/addresses/:addressId` (`usersApi.updateUserAddress`): Edits existing saved address.
- `PATCH /api/users/:userId/addresses/:addressId/default` (`usersApi.setDefaultAddress`): Sets active delivery address.
- `DELETE /api/users/:id/addresses/:addressId` (`usersApi.deleteUserAddress`): Deletes saved address.
- `PATCH /api/users/:id/location` (`usersApi.updateLocation`): Syncs live customer GPS coordinates.
- `DELETE /api/users/:id/account` (`usersApi.deleteAccount`): Deletes customer account and wipes PII.

### 4.6 💖 Favorites & Bookmarks
- `GET /api/users/:id/favorites` (`usersApi.getUserFavorites`): Customer bookmarked restaurants.
- `POST /api/users/:id/favorites` (`usersApi.addUserFavorite`): Adds restaurant to favorites.
- `DELETE /api/users/:id/favorites/:restaurantId` (`usersApi.deleteUserFavorite`): Removes restaurant from favorites.

### 4.7 🎟️ Offers & Promo Coupons
- `GET /api/offers/active` (`offerApi.activeOffers`): Home screen promotional banner carousel.
- `GET /api/coupons/available` (`offerApi.getCoupons`): Eligible coupons sheet in cart.
- `POST /api/coupons/validate` (`offerApi.validateCoupon`): Validates code eligibility against current subtotal.
- `POST /api/coupons/apply` (`offerApi.applyCoupon`): Applies discount to active checkout session.

### 4.8 ⭐ Reviews & Post-Delivery Ratings
- `POST /api/reviews` (`ReviewApi.submitReview`): Submits food, restaurant, and rider ratings via `GlobalDeliveryReviewModal.tsx`.
- `GET /api/restaurants/:id/reviews` (`ReviewApi.getRestaurantReviews`): Public review cards on restaurant screen.
- `GET /api/reviews` (`ReviewApi.getFilteredReviews`): Filtered customer reviews list.
- `PATCH /api/reviews/:id/report` (`ReviewApi.reportAbuse`): Flags inappropriate reviews.

### 4.9 🌐 Real-Time Socket.IO & Third-Party Integrations
- **Socket.IO (`/socket.io`)**: Subscribes to `order:updated` events for live order tracking (`useCustomerOrderSocket.ts`, `useLiveStatusUpdate.ts`).
- **Open-Meteo Weather API (`GET https://api.open-meteo.com/v1/forecast`)**: Live weather condition tags on home banners (`useHungrillaWeather.ts`).
- **Nominatim OpenStreetMap (`GET https://nominatim.openstreetmap.org/reverse`)**: Reverse geocoding for GPS address detection (`Usecustomerlocation.ts`).
- **Invoice QR Code (`GET https://api.qrserver.com/v1/create-qr-code/`)**: Dynamic tax invoice verification QR code.

---

## ⚠️ 5. Partial / Client Fallback / Simulated Customer APIs

| Feature Area | Current App Implementation | Why It Is Partial | Required Production Action |
|---|---|---|---|
| **Payment Gateway Checkout** | `gateway.service.ts` | Runs an artificial `1200ms` simulation timer before confirming payment success. | Integrate real native mobile Razorpay SDK / Custom Webview intent to replace client timer. |
| **Item Text Search** | `searchApi.searchItems` in `src/features/search/api/search.api.ts` | Filters locally cached menu items because backend lacks a dedicated dish search endpoint. | Implement dedicated backend endpoint `GET /api/menu/search?q=...`. |

---

## ⏳ 6. Missing / Planned Backend Endpoints for Customer App

1. **`GET /api/menu/search?q=:query`**
   - **Need:** Real-time dish text search across all restaurants.
   - **Current Workaround:** Client downloads menus and filters client-side in `searchApi.searchItems`.

2. **`POST /api/checkout/lock-stock`**
   - **Need:** Temporary 5-minute stock hold while customer completes Razorpay payment.
   - **Current Workaround:** Single-pass validation via `/checkout/cart-validate`.

---

## 🚫 7. Excluded Endpoints (Notifications, Rider & Admin)

The following endpoints have been **permanently eliminated** from the Customer App:

### 🔔 Notification APIs & Feature (Removed per User Request)
- `POST /api/notifications/register-device`
- `DELETE /api/notifications/register-device`
- `GET /api/notifications`
- `GET /api/notifications/unread-count`
- `PATCH /api/notifications/:id/read`
- `PATCH /api/notifications/read-all`
- `DELETE /api/notifications/:id`
- `DELETE /api/notifications`
- `GET /api/notifications/preferences`
- `PUT /api/notifications/preferences`

### 🚴 Rider / Delivery Partner APIs (Excluded)
- `GET /api/orders/partner/:partnerId` — Rider order pickup queue.
- `PATCH /api/orders/:id/status` — Rider order stage progression (`picked_up`, etc.).
- `PATCH /api/orders/:id/assign` / `PATCH /api/orders/:id/unassign` — Delivery assignment dispatcher.
- `PATCH /api/orders/:id/location` — Rider GPS coordinates broadcast.
- `POST /api/orders/:id/delivery-verification/request` — Doorstep OTP handover request.
- `POST /api/orders/:id/delivery-verification/confirm` — Doorstep OTP verification confirmation.
- `GET /api/rider/earnings` — Rider payouts & ledger.
- `GET /api/rider/goals` — Rider shift targets and incentives.

### 🛡️ Admin & Vendor Management APIs (Excluded)
- `GET /api/users` — Global customer user management.
- `POST /api/menu` — Menu item creation.
- `PATCH /api/menu/:id` — Menu item modification.
- `DELETE /api/menu/:id` — Menu item deletion.
- `PATCH /api/orders/:id/payment` — Direct administrative payment status overwrite.
- `POST /api/restaurants` — Restaurant vendor onboarding.
