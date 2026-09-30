# 🚀 Hungrilla API Integration Status (Worked_Api.md)

**Base URL:** `https://hungrilla.com//api`  
**WebSocket URL:** `https://hungrilla.com/`  
**Exclusions:** Notification APIs excluded per request.

---

## 📊 Summary Metrics

| Category | Total APIs | ✅ Done & Integrated | ⏳ Remaining / Partial |
| :--- | :---: | :---: | :---: |
| **1. Authentication & Account** | 7 | 7 | 0 |
| **2. Checkout & Bill Calculation** | 2 | 2 | 0 |
| **3. Payments & Gateway** | 3 | 2 | 1 |
| **4. Orders & Real-time Tracking** | 15 | 15 | 0 |
| **5. Menus & Variants** | 7 | 7 | 0 |
| **6. Offers & Promo Coupons** | 4 | 4 | 0 |
| **7. Users, Addresses & Favorites** | 11 | 11 | 0 |
| **8. Restaurants, Explore & Search** | 4 | 3 | 1 |
| **9. Reviews & Ratings** | 4 | 4 | 0 |
| **10. External Services & WebSockets** | 3 | 3 | 0 |
| **TOTAL** | **60** | **58** | **2** |

---

## 🟢 1. Done & Integrated APIs (58 Endpoints)

### 🔐 Authentication & Session
- [x] `POST /api/auth/login` &mdash; User login with JWT generation (`authApi.login`)
- [x] `POST /api/auth/signup` &mdash; New customer registration (`authApi.register`)
- [x] `POST /api/auth/refresh` &mdash; Transparent JWT token rotation on 401 (`authApi.refresh`)
- [x] `GET /api/auth/me` &mdash; Active session user profile (`authApi.me`)
- [x] `POST /api/auth/logout` &mdash; Session termination and token revocation (`authApi.logout`)
- [x] `POST /api/auth/password/reset-request` &mdash; Forgot password OTP trigger (`authApi.requestPasswordReset`)
- [x] `POST /api/auth/password/reset` &mdash; Password reset via OTP verification (`authApi.resetPassword`)

### 💳 Checkout & Dynamic Pricing
- [x] `POST /api/checkout/calculate-bill` &mdash; Real-time bill, tax, and discount breakdown (`checkoutApi.calculateBill`)
- [x] `POST /api/checkout/cart-validate` &mdash; Stock availability validation before checkout (`checkoutApi.validateCart`)

### 💰 Payments & Refunds
- [x] `GET /api/payments/methods` &mdash; Live payment options (UPI, Cards, Netbanking, COD) (`paymentsApi.getPaymentMethods`)
- [x] `POST /api/payments/razorpay/refund` &mdash; Automated Razorpay refund initiation on cancellation (`paymentsApi.processRazorpayRefund`)

### 📦 Orders & Lifecycle Management
- [x] `POST /api/orders` &mdash; Create and place customer order without `customerLocation`/`customerCurrentLocation` (`orderApi.createOrder`)
- [x] `GET /api/orders/user/:userId` &mdash; Fetch user order list and history (`orderApi.getUserOrders`)
- [x] `GET /api/orders/:id` &mdash; Fetch single order status and live details (`orderApi.getOrder`)
- [x] `GET /api/orders/:id/tracking-route` &mdash; Fetch live delivery route, rider GPS, and waypoints (`orderApi.getTrackingRoute`)
- [x] `POST /api/orders/:id/cancel` &mdash; Cancel order with reason (`orderApi.cancelOrder`)
- [x] `POST /api/orders/:id/reorder` &mdash; 1-click reorder items from past orders (`orderApi.reorder`)
- [x] `GET /api/orders/:id/invoice` &mdash; Fetch and generate customer tax invoice (`orderApi.getOrderInvoice`)
- [x] `PATCH /api/orders/:id/instructions` &mdash; Update delivery instructions (`orderApi.updateDeliveryInstructions`)
- [x] `GET /api/orders/partner/:partnerId` &mdash; Delivery partner queue retrieval (`orderApi.getPartnerOrders`)
- [x] `PATCH /api/orders/:id/status` &mdash; Update order status (`orderApi.updateOrderStatus`)
- [x] `PATCH /api/orders/:id/payment` &mdash; Update payment status (`orderApi.updatePaymentStatus`)
- [x] `PATCH /api/orders/:id/assign` &mdash; Assign order to rider (`orderApi.assignOrder`)
- [x] `PATCH /api/orders/:id/unassign` &mdash; Unassign order from rider (`orderApi.unassignOrder`)
- [x] `PATCH /api/orders/:id/location` &mdash; Update rider GPS coordinates via REST fallback (`orderApi.updateOrderLocation`)
- [x] `POST /api/orders/:id/delivery-verification/request` &mdash; Request delivery handover OTP (`orderApi.requestDeliveryVerification`)
- [x] `POST /api/orders/:id/delivery-verification/confirm` &mdash; Confirm delivery with OTP (`orderApi.confirmDelivery`)

### 🍔 Menus & Catalog
- [x] `GET /api/menu` &mdash; Fetch catalog menu items (`menuApi.getMenus`)
- [x] `GET /api/menu/:id` &mdash; Fetch single item details (`menuApi.getMenu`)
- [x] `GET /api/menu/:id/variants` &mdash; Fetch item sizes, crusts, toppings and addons (`menuApi.getMenuVariants`)
- [x] `GET /api/categories` &mdash; Fetch dynamic food categories (`menuApi.getMenuCategories`)
- [x] `POST /api/menu` &mdash; Create menu item (`menuApi.createMenu`)
- [x] `PATCH /api/menu/:id` &mdash; Update menu item details (`menuApi.updateMenu`)
- [x] `DELETE /api/menu/:id` &mdash; Remove menu item (`menuApi.deleteMenu`)

### 🎟️ Offers & Promo Coupons
- [x] `GET /api/offers/active` &mdash; Fetch active banner promotional deals (`offerApi.activeOffers`)
- [x] `POST /api/coupons/validate` &mdash; Validate coupon code and threshold (`offerApi.validateCoupon`)
- [x] `POST /api/coupons/apply` &mdash; Apply coupon to order session (`offerApi.applyCoupon`)
- [x] `GET /api/coupons/available` &mdash; List eligible coupons for restaurant (`offerApi.getCoupons`)

### 👤 Users, Addresses & Favorites
- [x] `GET /api/users` &mdash; Admin customer retrieval (`usersApi.getAllUsers`)
- [x] `PATCH /api/users/:id/location` &mdash; Sync user GPS location (`usersApi.updateLocation`)
- [x] `GET /api/users/:id/addresses` &mdash; Fetch saved delivery addresses (`usersApi.getUserAddresses`)
- [x] `POST /api/users/:id/addresses` &mdash; Save new delivery address (`usersApi.addUserAddress`)
- [x] `PATCH /api/users/:userId/addresses/:addressId` &mdash; Update existing address (`usersApi.updateUserAddress`)
- [x] `PATCH /api/users/:userId/addresses/:addressId/default` &mdash; Set primary address (`usersApi.setDefaultAddress`)
- [x] `DELETE /api/users/:id/addresses/:addressId` &mdash; Delete saved address (`usersApi.deleteUserAddress`)
- [x] `DELETE /api/users/:id/account` &mdash; Customer account deletion (`usersApi.deleteAccount`)
- [x] `GET /api/users/:id/favorites` &mdash; Fetch bookmarked favorites (`usersApi.getUserFavorites`)
- [x] `POST /api/users/:id/favorites` &mdash; Add restaurant to favorites (`usersApi.addUserFavorite`)
- [x] `DELETE /api/users/:id/favorites/:restaurantId` &mdash; Remove restaurant from favorites (`usersApi.deleteUserFavorite`)

### 🏪 Restaurants & Explore
- [x] `GET /api/restaurants` &mdash; Fetch restaurant list with city and open status filters (`exploreApi.getAllRestaurants`, `searchApi.searchRestaurants`)
- [x] `GET /api/restaurants/:id` &mdash; Fetch restaurant details, timings, and delivery radius (`restaurantApi.getRestaurantDetails`)
- [x] `GET /api/menu/branch/:id` &mdash; Fetch branch-specific menu items (`restaurantApi.getResaurantBasedMenus`, `searchApi.getMenuByBranchId`)

### ⭐ Reviews & Ratings
- [x] `POST /api/reviews` &mdash; Submit food, restaurant, and delivery reviews (`ReviewApi.submitReview`)
- [x] `GET /api/restaurants/:id/reviews` &mdash; Fetch public reviews for a restaurant (`ReviewApi.getRestaurantReviews`)
- [x] `GET /api/reviews` &mdash; Fetch filtered reviews by status and tabs (`ReviewApi.getFilteredReviews`)
- [x] `PATCH /api/reviews/:id/report` &mdash; Report abusive or inappropriate review (`ReviewApi.reportAbuse`)

> **📋 Post-Delivery Review Lifecycle Rule (Global Root Layout Architecture):**
> - **During active order lifecycle** (`PENDING`, `CONFIRMED`, `PREPARING`, `READY`, `OUT_FOR_DELIVERY`), review & rating triggers are strictly **hidden/disabled**.
> - **Global Root Layout Trigger (`src/app/_layout.tsx` &rarr; `GlobalDeliveryReviewModal`):**
>   - Integrated globally in root layout `<GlobalDeliveryReviewModal />` listening to real-time Socket.IO `order:updated` events and push notifications.
>   - **Once the delivery partner marks the order as `DELIVERED`** (`order.orderStatus = "delivered"` / `status = "completed"`), the global modal card automatically pops up anywhere in the app:
>     - **Header:** "Order Delivered 🎉" &mdash; *"Your order has been delivered. How was your experience?"*
>     - **Category Tabs:** Restaurant, Food Quality, Delivery Service
>     - **Rating Selectors:** Interactive 1–5 star rating for Overall, Food, and Delivery
>     - **Feedback Input:** Optional written review comment
>     - **Submission:** Direct `POST /api/reviews` dispatch (`ReviewApi.submitReview`) with automatic cache updates and toast confirmation.
>   - Keeps `CustomerOrderTrackingScreen.tsx` clean and ensures customer is prompted at the right moment across the entire app.

### 🌐 External Services & WebSockets
- [x] `GET https://api.openweathermap.org/data/2.5/weather` &mdash; Live temperature & weather tags (`useHungrillaWeather`)
- [x] `GET https://nominatim.openstreetmap.org/reverse` &mdash; Reverse geocoding for GPS addresses (`Usecustomerlocation.ts`)
- [x] `Socket.io WebSocket Client` &mdash; Live order tracking & rider GPS synchronization (`socketEvents`, `useLiveStatusUpdate`)

---

## ⏳ 2. Remaining / Partial APIs (2 Items)

| # | Feature Area | Current Status | Required Action / Description |
| :--- | :--- | :--- | :--- |
| 1 | **Native Razorpay SDK Integration** (`gateway.service.ts`) | ⚠️ **Simulated (1200ms timer)** | Backend endpoints (`/api/payments/methods`, `/api/payments/razorpay/refund`) are fully live and integrated in UI. The native native mobile SDK checkout trigger (`react-native-razorpay` / Custom Webview checkout) needs to replace client timer simulation. |
| 2 | **Server-side Item Text Search Endpoint** (`searchApi.searchItems`) | ⚠️ **Client Fallback** | Restaurant search (`GET /api/restaurants`) is live. Item search currently filters local menu data because the backend lacks a dedicated `GET /api/menu/search?q=` endpoint. |
