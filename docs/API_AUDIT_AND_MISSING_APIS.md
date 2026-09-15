# 🍔 Hungrilla Delivery App — Complete API Audit, Live Probe & Missing APIs Report

> **Date:** September 12, 2026  
> **Environment Tested:** Production / Staging (`https://bnservice.online`)  
> **Target Application:** Hungrilla Customer & Delivery App  

---

## 📑 Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [Live API Test & Probe Matrix](#2-live-api-test--probe-matrix)
3. [Critical Missing APIs for a Complete Food Delivery App](#3-critical-missing-apis-for-a-complete-food-delivery-app)
   - [A. Checkout & Cart Flow](#a-checkout--cart-flow)
   - [B. Payment Gateway & Methods Flow](#b-payment-gateway--methods-flow)
   - [C. Order Lifecycle & Live Tracking Flow](#c-order-lifecycle--live-tracking-flow)
   - [D. Offers, Coupons & Discounts Flow](#d-offers-coupons--discounts-flow)
   - [E. Menu Item Customization (Variants & Add-ons)](#e-menu-item-customization-variants--add-ons)
   - [F. Address, Geolocation & Geofencing Flow](#f-address-geolocation--geofencing-flow)
   - [G. Push Notifications & In-App Alerts](#g-push-notifications--in-app-alerts)
   - [H. Customer Account, Security & Store Compliance](#h-customer-account-security--store-compliance)
4. [Frontend Mobile App Codebase Deficiencies & Fixes](#4-frontend-mobile-app-codebase-deficiencies--fixes)
5. [Complete Target API Contracts Specification](#5-complete-target-api-contracts-specification)

---

## 1. Executive Summary

An end-to-end audit and automated live probing of the Hungrilla backend (`https://bnservice.online`) was conducted in conjunction with a source code review of all frontend feature modules (`src/features/*`, `src/apis/*`, `src/store/*`).

### Key Findings:
- **Core Catalog & Auth:** Fully working (User login, Signup, Token Refresh, Menu catalog, Restaurant listings).
- **Payment Gateway:** **Mocked in mobile app** (`usePayment.ts` uses `setTimeout(1200)`); backend has Razorpay endpoints but returns `500 Razorpay is not configured on the server.`
- **Cart Management:** 100% client-side (Zustand). No server synchronization across devices.
- **Missing Vital Delivery Flows:** Order cancellation by customer, dynamic bill calculation (taxes + packaging + surge + tip), coupon validation, item variant customization, and store-mandatory account deletion.

---

## 2. Live API Test & Probe Matrix

| Category | Endpoint | HTTP Method | Live Status | Result / Notes |
| :--- | :--- | :---: | :---: | :--- |
| **Auth** | `/api/auth/login` | `POST` | `200 OK` | ✅ Working (Admin & Delivery credentials valid) |
| **Auth** | `/api/auth/signup` | `POST` | `201 Created` | ✅ Working (Customer registration functional) |
| **Auth** | `/api/auth/me` | `GET` | `200 OK` | ✅ Working (Active session retrieval) |
| **Auth** | `/api/auth/refresh` | `POST` | `200 OK` | ✅ Working (JWT token renewal) |
| **Auth** | `/api/auth/otp/request` | `POST` | `200 OK` | ✅ Working (Generates `otpId` and expiration) |
| **Users** | `/api/users` | `GET` | `200 OK` | ✅ Working (Admin authorized) |
| **Users** | `/api/users/:id/location` | `PATCH` | `200 OK` | ✅ Working (Live coordinates update) |
| **Users** | `/api/users/:id/addresses` | `GET` | `200 OK` | ✅ Working (Fetches saved address book) |
| **Users** | `/api/users/:id/addresses` | `POST` | `201 Created` | ✅ Working (Adds new address) |
| **Users** | `/api/users/:id/addresses/:addrId` | `PATCH` | `404 Not Found` | ❌ **Broken on Backend** (Fails to update address) |
| **Users** | `/api/users/:id/addresses/:addrId` | `DELETE` | `200 OK` | ✅ Working (Deletes address) |
| **Users** | `/api/users/:id/favorites` | `GET` / `POST` | `200 OK` | ✅ Working (Bookmark restaurant) |
| **Menu** | `/api/menu` | `GET` | `200 OK` | ✅ Working (Global menu catalog) |
| **Menu** | `/api/menu/:id` | `GET` | `200 OK` | ✅ Working (Single dish details) |
| **Menu** | `/api/categories` | `GET` | `200 OK` | ✅ Working (Food categories list) |
| **Menu** | `/api/menu/branch/:id` | `GET` | `200 OK` | ✅ Working (Branch menu items) |
| **Restaurants** | `/api/restaurants` | `GET` | `200 OK` | ✅ Working (Restaurant list with filters) |
| **Restaurants** | `/api/restaurants/:id` | `GET` | `200 OK` | ✅ Working (Restaurant profile) |
| **Restaurants** | `/api/restaurants/:id/menu` | `GET` | `200 OK` | ✅ Working (Menu by restaurant) |
| **Restaurants** | `/api/restaurants/:id/reviews` | `GET` | `200 OK` | ✅ Working (Public customer reviews) |
| **Orders** | `/api/orders` | `POST` | `201 Created` | ✅ Working (Creates new order) |
| **Orders** | `/api/orders/user/:userId` | `GET` | `200 OK` | ✅ Working (Customer order history) |
| **Orders** | `/api/orders/:orderId` | `GET` | `200 HTML` | ❌ **Missing Backend Route** (Returns SPA fallback HTML) |
| **Orders** | `/api/orders/:id/status` | `PATCH` | `200 OK` | ✅ Working (Order status transition) |
| **Orders** | `/api/orders/:id/cancel` | `POST` | `404 Not Found` | ❌ **Missing Backend Route** (Customer cancellation) |
| **Orders** | `/api/orders/partner/:id` | `GET` | `200 OK` | ✅ Working (Rider active orders list) |
| **Payments** | `/api/payments/razorpay/quote` | `POST` | `200 OK` | ✅ Working (Item price subtotal calculation) |
| **Payments** | `/api/payments/razorpay/create-order` | `POST` | `500 Error` | ❌ **Backend Config Error** (`Razorpay is not configured`) |
| **Payments** | `/api/payments/razorpay/verify` | `POST` | `Timeout/400` | ⚠️ Blocked until Razorpay order is active |
| **Payments** | `/api/payments/razorpay/refund` | `POST` | `404 Not Found` | ❌ **Missing Backend Route** (Refund processing) |
| **Coupons** | `/api/offers` | `GET` | `200 OK` | ✅ Working (Admin offer list) |
| **Coupons** | `/api/offers/active` | `GET` | `200 HTML` | ❌ **Missing Backend Route** (Returns SPA fallback) |
| **Coupons** | `/api/coupons/validate` | `POST` | `404 Not Found` | ❌ **Missing Backend Route** (Promo code validation) |
| **Coupons** | `/api/coupons/available` | `POST` | `404 Not Found` | ❌ **Missing Backend Route** (Applicable coupons) |
| **Reviews** | `/api/reviews` | `POST` | `404 Not Found` | ❌ **Missing Backend Route** (Global review submit) |
| **Delivery** | `/api/delivery-zones` | `GET` | `200 OK` | ✅ Working |
| **Delivery** | `/api/delivery-zones/check/:pinCode` | `GET` | `200/404` | ✅ Working (Pincode serviceability check) |
| **Master Data** | `/api/master-data/cities` | `GET` | `200 OK` | ✅ Working |
| **Master Data** | `/api/master-data/cuisines` | `GET` | `200 OK` | ✅ Working |
| **Master Data** | `/api/master-data/tax-config` | `GET` | `200 OK` | ✅ Working (`CGST 2.5%`, `SGST 2.5%`) |

---

## 3. Critical Missing APIs for a Complete Food Delivery App

### A. Checkout & Cart Flow
1. **`POST /api/checkout/calculate-bill` (P0 - Critical)**
   - Calculates true breakdown:
     - Subtotal
     - Taxes (`CGST + SGST` from `/master-data/tax-config`)
     - Restaurant packaging charge
     - Dynamic distance-based delivery fee
     - Delivery partner tip
     - Platform fee / Surge charge
     - Applied coupon discount
2. **`GET /api/cart` & `POST /api/cart/sync` (P1 - High)**
   - Syncs cart across user sessions and devices; auto-merges anonymous local cart upon user login.
3. **`POST /api/cart/validate` (P0 - Critical)**
   - Verifies item stock, restaurant open/closed status, and price consistency right before checkout.

### B. Payment Gateway & Methods Flow
1. **`GET /api/payments/methods` (P0 - Critical)**
   - Returns available payment methods dynamically (UPI, Cards, Netbanking, COD, Wallets).
2. **`POST /api/payments/razorpay/create-order` (P0 - Critical)**
   - Configure Razorpay API Key & Secret on the backend server.
3. **`POST /api/payments/razorpay/verify` (P0 - Critical)**
   - Backend cryptographic signature verification for Razorpay payment payload.
4. **`POST /api/payments/upi/initiate` (P1 - High)**
   - Generates UPI intent URLs for Google Pay, PhonePe, and Paytm on Android/iOS.
5. **`GET /api/payments/saved-cards` & `DELETE /api/payments/saved-cards/:id` (P1 - High)**
   - Manages tokenized cards for 1-click checkout.
6. **`POST /api/payments/refund` (P0 - Critical)**
   - Processes automatic gateway refunds on cancelled or rejected orders.

### C. Order Lifecycle & Live Tracking Flow
1. **`GET /api/orders/:id` (P0 - Critical)**
   - Single order retrieval by order ID for tracking screens and deep links.
2. **`POST /api/orders/:id/cancel` (P0 - Critical)**
   - Allows customer to cancel an order before the restaurant starts preparing it.
3. **`POST /api/orders/:id/reorder` (P1 - High)**
   - Quick 1-click reorder of items from past orders into the active cart.
4. **`GET /api/orders/:id/invoice` (P1 - High)**
   - Generates or downloads a tax-compliant PDF/HTML invoice for completed orders.
5. **`PATCH /api/orders/:id/instructions` (P2 - Medium)**
   - Delivery instructions (e.g., *"Don't ring bell"*, *"Leave at security desk"*).

### D. Offers, Coupons & Discounts Flow
1. **`POST /api/coupons/validate` (P0 - Critical)**
   - Validates coupon code, min cart value, usage limits, and calculates discount.
2. **`GET /api/coupons/available?restaurantId=...&subtotal=...` (P0 - Critical)**
   - Returns coupons strictly applicable to the selected restaurant and subtotal.

### E. Menu Item Customization (Variants & Add-ons)
1. **`GET /api/menu/:id/variants` (P0 - Critical)**
   - Size options (Small, Medium, Large)
   - Crust / base selection
   - Paid Add-ons & Extras (Extra Cheese, Dips, Toppings)
   - Mandatory/Optional choices rules

### F. Address, Geolocation & Geofencing Flow
1. **`PATCH /api/users/:userId/addresses/:addressId` (P0 - Bug Fix)**
   - Fix backend route to permit updating existing addresses.
2. **`PATCH /api/users/:userId/addresses/:addressId/default` (P1 - High)**
   - Set primary/default delivery address.
3. **`POST /api/delivery-zones/check-coordinates` (P1 - High)**
   - Real geofenced polygon lookup based on latitude/longitude coordinates.
4. **`GET /api/location/reverse-geocode` & `GET /api/location/autocomplete` (P1 - High)**
   - Backend Google Maps proxy to protect client-side API keys.

### G. Push Notifications & In-App Alerts
1. **`POST /api/notifications/register-token` (P0 - Critical)**
   - Registers Expo Push Token / FCM token for order background updates.
2. **`GET /api/notifications/user/:userId` (P1 - High)**
   - User-specific notification inbox.
3. **`PATCH /api/notifications/:id/read` (P2 - Medium)**
   - Marks individual/all notifications as read.

### H. Customer Account, Security & Store Compliance
1. **`DELETE /api/users/:id/account` (P0 - App Store / Play Store Mandatory)**
   - Complete account deletion endpoint required by Apple and Google store guidelines.
2. **`POST /api/auth/password/reset-request` & `POST /api/auth/password/reset` (P1 - High)**
   - SMS OTP / Email password reset flow.
3. **`POST /api/support/tickets` & `GET /api/support/tickets` (P2 - Medium)**
   - Customer support ticket creation and dispute resolution.

---

## 4. Frontend Mobile App Codebase Deficiencies & Fixes

### 1. `src/features/payment/`
- **Current State:** [usePayment.ts](file:///e:/hungrilla/src/features/payment/hooks/usePayment.ts) runs a dummy simulated payment with `setTimeout(1200)`.
- **Fix:** Create [src/features/payment/api/payment.api.ts](file:///e:/hungrilla/src/features/payment/api/payment.api.ts) with `createRazorpayOrder` and `verifyPayment`.

### 2. `src/features/search/`
- **Current State:** [search.api.ts](file:///e:/hungrilla/src/features/search/api/search.api.ts) filters local static dummy data in `searchItems()`.
- **Fix:** Point search queries to backend restaurant & dish search API (`GET /api/restaurants?search=...`).

### 3. `src/features/offersAndCupons/`
- **Current State:** [offer.api.ts](file:///e:/hungrilla/src/features/offersAndCupons/api/offer.api.ts) calls `/api/offers/active` and `/api/coupons/validate` which return 404/HTML.
- **Fix:** Update frontend to fallback gracefully to `GET /api/offers` until backend deploys coupon validation.

---

## 5. Complete Target API Contracts Specification

### 1. Calculate Checkout Bill
```http
POST /api/checkout/calculate-bill
Authorization: Bearer <token>
Content-Type: application/json

{
  "restaurantId": "rest-217ce5f1",
  "items": [
    { "id": 1, "price": 299, "quantity": 2, "variantId": "v-1" }
  ],
  "addressId": "addr_123",
  "couponCode": "WELCOME50",
  "tip": 30
}
```
**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "itemTotal": 598.00,
    "taxes": { "cgst": 14.95, "sgst": 14.95, "totalTax": 29.90 },
    "deliveryCharge": 35.00,
    "packagingCharge": 20.00,
    "platformFee": 5.00,
    "tip": 30.00,
    "discount": 50.00,
    "grandTotal": 667.90
  }
}
```

### 2. Razorpay Create Order & Verification
```http
POST /api/payments/razorpay/create-order
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "ORD-1789213850084-580",
  "amount": 667.90,
  "currency": "INR"
}
```
**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "razorpayOrderId": "order_NXg78AbCdEf",
    "amount": 66790,
    "currency": "INR",
    "key": "rzp_test_..."
  }
}
```

```http
POST /api/payments/razorpay/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "ORD-1789213850084-580",
  "razorpayOrderId": "order_NXg78AbCdEf",
  "razorpayPaymentId": "pay_NXg89GhIjKl",
  "razorpaySignature": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
}
```
**Response (200 OK):**
```json
{
  "success": true,
  "message": "Payment verified and order confirmed.",
  "data": {
    "paymentStatus": "paid",
    "orderStatus": "confirmed"
  }
}
```

### 3. Customer Order Cancellation
```http
POST /api/orders/:id/cancel
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Ordered by mistake"
}
```
**Response (200 OK):**
```json
{
  "success": true,
  "message": "Order cancelled successfully.",
  "data": {
    "orderId": "ORD-1789213850084-580",
    "status": "cancelled",
    "refundInitiated": true,
    "refundAmount": 667.90
  }
}
```
