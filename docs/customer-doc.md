# Hungrilla Customer App API & Socket Documentation

Comprehensive specification for the **Hungrilla Customer Mobile Application**. Contains all REST API endpoints, Socket.IO real-time event protocols, polling fallback strategies, and payload schemas.

---

## 1. Core Architecture & Configuration

### Environment Variables
```env
EXPO_PUBLIC_API_URL=https://hungrilla.com/api
EXPO_PUBLIC_SOCKET_URL=https://hungrilla.com
```

### Base URLs & Headers
- **REST Base URL:** `${EXPO_PUBLIC_API_URL}` (e.g. `https://hungrilla.com/api`)
- **Socket.IO URL:** `${EXPO_PUBLIC_SOCKET_URL}` (Path: `/socket.io`)
- **Headers:**
  ```http
  Authorization: Bearer <customer_jwt_token>
  Content-Type: application/json
  ```

---

## 2. Authentication & Profile APIs

### 2.1 Customer Login / Request OTP
- **Method:** `POST`
- **Endpoint:** `/auth/login` or `/auth/otp/send`
- **Request:**
  ```json
  {
    "phone": "9876543210"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "OTP sent successfully",
    "otpSent": true
  }
  ```

### 2.2 Verify OTP & Retrieve JWT Tokens
- **Method:** `POST`
- **Endpoint:** `/auth/otp/verify`
- **Request:**
  ```json
  {
    "phone": "9876543210",
    "otp": "123456"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "token": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi...",
    "user": {
      "id": "cust-101",
      "name": "Rahul Kumar",
      "phone": "9876543210",
      "role": "customer"
    }
  }
  ```

### 2.3 Token Rotation & Refresh
- **Method:** `POST`
- **Endpoint:** `/auth/refresh`
- **Request:**
  ```json
  {
    "refreshToken": "eyJhbGciOi..."
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "token": "eyJhbGciOi...freshAccessToken",
    "refreshToken": "eyJhbGciOi...freshRefreshToken"
  }
  ```

### 2.4 User Addresses Management
- **GET** `/users/:userId/addresses` — Fetch saved addresses
- **POST** `/users/:userId/addresses` — Add new delivery address
- **PATCH** `/users/:userId/addresses/:addressId` — Edit address
- **PATCH** `/users/:userId/addresses/:addressId/default` — Set default address
- **DELETE** `/users/:userId/addresses/:addressId` — Remove address

---

## 3. Restaurants, Menus & Discovery APIs

### 3.1 Search & Filter Restaurants
- **Method:** `GET`
- **Endpoint:** `/restaurants`
- **Query Params:** `cityId`, `isOpen`, `search`
- **Response (200 OK):**
  ```json
  {
    "restaurants": [
      {
        "id": "rest-1",
        "name": "Paradise Biryani",
        "cuisine": "Biryani, North Indian",
        "rating": 4.6,
        "avgDeliveryTime": "30 mins",
        "costForTwo": 400,
        "bannerImage": "https://...",
        "logo": "https://...",
        "isOpen": true
      }
    ]
  }
  ```

### 3.2 Get Restaurant Details
- **Method:** `GET`
- **Endpoint:** `/restaurants/:id`
- **Response (200 OK):**
  ```json
  {
    "restaurant": {
      "id": "rest-1",
      "name": "Paradise Biryani",
      "cuisineTypes": "Biryani, North Indian, Chinese",
      "avgDeliveryTime": "25-30 mins",
      "minOrderAmount": 149,
      "address": "MG Road, Bengaluru",
      "rating": 4.6,
      "totalReviews": 128
    }
  }
  ```

### 3.3 Get Restaurant Branch Menus
- **Method:** `GET`
- **Endpoint:** `/menu/branch/:restaurantId`
- **Response (200 OK):**
  ```json
  {
    "items": [
      {
        "id": 101,
        "name": "Hyderabadi Dum Biryani",
        "description": "Authentic fragrant dum biryani with spices and tender meat.",
        "price": 299,
        "category": "Biryani",
        "vegOrNonVeg": "NonVeg",
        "image": "https://...",
        "rating": 4.8,
        "stock": 20,
        "isAvailable": true,
        "restaurantId": "rest-1"
      }
    ]
  }
  ```

### 3.4 Get Menu Item Variants & Add-ons
- **Method:** `GET`
- **Endpoint:** `/menu/:id/variants`
- **Response (200 OK):**
  ```json
  {
    "menuId": 101,
    "name": "Hyderabadi Dum Biryani",
    "basePrice": 299,
    "sizes": [
      { "id": "sz-half", "name": "Half", "price": 299 },
      { "id": "sz-full", "name": "Full", "price": 499 }
    ],
    "addonGroups": [
      {
        "id": "addon-grp-1",
        "title": "Add Extra Gravy / Raita",
        "isRequired": false,
        "addons": [
          { "id": "extra-raita", "name": "Extra Raita", "price": 30 }
        ]
      }
    ]
  }
  ```

---

## 4. Cart, Bill Calculation & Coupons

### 4.1 Calculate Checkout Bill (Live Tax & Fees Breakdown)
- **Method:** `POST`
- **Endpoint:** `/checkout/calculate-bill`
- **Request:**
  ```json
  {
    "restaurantId": "rest-1",
    "items": [
      { "id": 101, "price": 299, "quantity": 2 }
    ],
    "couponCode": "WELCOME50",
    "tip": 20
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "bill": {
      "itemTotal": 598,
      "taxBreakdown": {
        "cgstRate": 2.5,
        "cgstAmount": 14.95,
        "sgstRate": 2.5,
        "sgstAmount": 14.95,
        "totalTax": 29.90
      },
      "deliveryCharge": 35,
      "packagingCharge": 15,
      "platformFee": 5,
      "couponDiscount": 50,
      "tip": 20,
      "grandTotal": 652.90,
      "totalSavings": 50
    }
  }
  ```

### 4.2 Validate & Apply Coupons
- **GET** `/offers/active` — List available promotions
- **POST** `/coupons/validate` — Check if coupon is valid for current cart
- **POST** `/coupons/apply` — Apply discount to cart

---

## 5. Order Creation, Lifecycle & Tracking

### 5.1 Create Order
- **Method:** `POST`
- **Endpoint:** `/orders`
- **Request:**
  ```json
  {
    "restaurantId": "rest-1",
    "deliveryAddress": "Flat 402, Sunshine Heights, Bengaluru",
    "pinCode": "560001",
    "items": [
      { "id": 101, "name": "Hyderabadi Dum Biryani", "price": 299, "quantity": 2 }
    ],
    "totalAmount": 652.90,
    "paymentMethod": "online"
  }
  ```

### 5.2 Get Customer Orders List
- **Method:** `GET`
- **Endpoint:** `/orders/user/:userId`
- **Response (200 OK):**
  ```json
  {
    "orders": [
      {
        "id": "ORD-12345",
        "orderStatus": "preparing",
        "totalAmount": 652.90,
        "createdAt": "2026-09-26T10:00:00Z"
      }
    ]
  }
  ```

### 5.3 Get Single Order Tracking Details
- **Method:** `GET`
- **Endpoint:** `/orders/:orderId`
- **Response (200 OK):**
  ```json
  {
    "order": {
      "id": "ORD-12345",
      "orderStatus": "out_for_delivery",
      "deliveryPartnerId": "rider-99",
      "deliveryPartnerName": "Amit Sharma",
      "deliveryPartnerPhone": "9811122233",
      "partnerCurrentLocation": {
        "lat": 12.9716,
        "lng": 77.5946,
        "updatedAt": "2026-09-26T10:25:00Z"
      },
      "deliveryVerificationCode": "4821",
      "totalAmount": 652.90,
      "paymentStatus": "paid"
    }
  }
  ```

### 5.4 Order Actions & Live Tracking Route
- **GET** `/orders/:id/tracking-route` — Fetch live delivery route, partner coordinates, restaurant pickup, and drop waypoints
- **POST** `/orders/:id/cancel` — Cancel order (refund triggered if prepaid)
- **POST** `/orders/:id/reorder` — 1-click reorder availability verification
- **GET** `/orders/:id/invoice` — Download GST tax invoice
- **PATCH** `/orders/:id/instructions` — Update delivery drop-off instructions

---

## 6. Real-Time Socket.IO & Polling Fallback Specification

### 6.1 Socket Connection Handshake
```typescript
import { io } from "socket.io-client";

const socket = io("https://hungrilla.com", {
  path: "/socket.io",
  auth: { token: `Bearer ${customerAccessToken}` },
  query: { token: `Bearer ${customerAccessToken}` },
  transports: ["polling", "websocket"],
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 2000,
});
```

### 6.2 Subscribed Customer Events
1. **`order:updated`**
   - **Payload Envelope:**
     ```json
     {
       "eventType": "status_changed",
       "message": "Order is out for delivery",
       "order": {
         "id": "ORD-12345",
         "orderStatus": "out_for_delivery",
         "partnerCurrentLocation": { "lat": 12.9716, "lng": 77.5946 },
         "deliveryVerificationCode": "4821"
       },
       "timestamp": "2026-09-26T10:25:00Z"
     }
     ```
   - **Event Types:**
     - `order_created`: Placed confirmation
     - `status_changed`: `pending` → `confirmed`/`preparing` → `ready` → `out_for_delivery` → `delivered`
     - `partner_assigned`: Rider name & phone assigned
     - `location_updated`: Live driver GPS marker on tracking map
     - `verification_requested`: Doorstep handover OTP code generated
     - `otp_verified` / `status_changed` (`delivered`): Order completed

2. **`notification:new`**
   - In-app toast & badge update notification.

### 6.3 Customer Polling Fallback Matrix
When WebSocket encounters network errors or disconnects:
- **Active Orders (`pending`, `preparing`, `ready`, `out_for_delivery`):**
  - **Socket Connected:** Background sync every `25–30 seconds`
  - **Socket Disconnected / Error:** Fast polling every `4 seconds` via `GET /api/orders/:orderId`
- **Completed Orders (`delivered`, `cancelled`):**
  - Polling stops immediately (`refetchInterval: false`).

---

## 7. Customer Reviews & Ratings

- **POST** `/reviews` — Submit post-delivery overall, food, and rider review
  ```json
  {
    "orderId": "ORD-12345",
    "restaurantId": "rest-1",
    "rating": 5,
    "foodRating": 5,
    "deliveryRating": 5,
    "reviewType": "restaurant",
    "reviewText": "Hot and fresh food delivered quickly!"
  }
  ```
- **GET** `/restaurants/:id/reviews` — Fetch public restaurant reviews list
- **PATCH** `/reviews/:id/report` — Report spam or offensive review
