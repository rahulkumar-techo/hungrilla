# 📱 Hungrilla Android App API Integration Guide

**Last Updated:** July 26, 2026  
**Target Audience:** Android App Developers (Customer App)

This document contains all the REST API endpoints required to build the Hungrilla Customer Android Application. Data should be fetched using standard Android networking libraries like **Retrofit** or **OkHttp**.

---

## 🌐 1. Base Environments
- **Production URL:** `https://bnservice.online`
- **API Base Path:** `https://bnservice.online/api`
- **Development/Local (Emulator):** `http://10.0.2.2:3000/api`
- **Development/Local (Physical Device):** `http://<your-computer-local-ip>:3000/api`

## 🔐 2. Authentication & Headers
All protected API endpoints require the JWT token in the `Authorization` header.
```http
Authorization: Bearer <your_jwt_access_token>
Content-Type: application/json
```
> **Note for Android:** Store the JWT token securely using `EncryptedSharedPreferences` or `DataStore`.

---

## 👤 3. Auth & User Profile APIs

### 3.1 Request OTP (Login/Signup)
- **Endpoint:** `POST /api/auth/otp/request`
- **Auth Required:** No
- **Request Body:**
  ```json
  {
    "phone": "9876543210",
    "purpose": "login" // Options: login, signup, password_reset
  }
  ```
- **Response (200 OK):** Save the `otpId` returned to pass into the verify endpoint.
  ```json
  {
    "success": true,
    "otpId": "otp_12345",
    "message": "OTP sent successfully"
  }
  ```

### 3.2 Verify OTP (Login/Signup)
- **Endpoint:** `POST /api/auth/otp/verify`
- **Auth Required:** No
- **Request Body:**
  ```json
  {
    "otpId": "otp_12345",
    "code": "123456"
  }
  ```
- **Response (200 OK):** Returns the access token.
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "USER-123",
      "name": "John Doe",
      "phone": "9876543210",
      "role": "customer"
    }
  }
  ```

### 3.3 Get Current User Profile
- **Endpoint:** `GET /api/auth/me`
- **Auth Required:** Yes
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "user": {
      "id": "USER-123",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "9876543210",
      "role": "customer"
    }
  }
  ```

---

## 📍 4. Location & Address APIs

### 4.1 Update Live Location (GPS)
- **Endpoint:** `PATCH /api/users/:userId/location`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "lat": 23.3441,
    "lng": 85.3096
  }
  ```

### 4.2 Get Saved Addresses
- **Endpoint:** `GET /api/users/:userId/addresses`
- **Auth Required:** Yes
- **Response (200 OK):** Returns a list of addresses.

### 4.3 Add New Address
- **Endpoint:** `POST /api/users/:userId/addresses`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "label": "Home",
    "addressLine": "123 Main Street, Appt 4B",
    "city": "Ranchi",
    "pinCode": "834001",
    "latitude": 23.3441,
    "longitude": 85.3096,
    "isDefault": true
  }
  ```

### 4.4 Delete Address
- **Endpoint:** `DELETE /api/users/:userId/addresses/:addressId`
- **Auth Required:** Yes

---

## 🍔 5. Restaurants & Menu Discovery

### 5.1 Get All Active Restaurants
- **Endpoint:** `GET /api/restaurants`
- **Auth Required:** No
- **Query Params (Optional):** `?cityId=1&isOpen=true`
- **Response:** Returns list of restaurants with banner images and ratings.

### 5.2 Get Restaurant Details & Menu
- **Endpoint:** `GET /api/restaurants/:restaurantId`
- **Auth Required:** No

### 5.3 Get All Categories
- **Endpoint:** `GET /api/categories`
- **Auth Required:** No
- **Response:** Returns list of food categories (Pizza, Burger, etc.) with emojis/icons.

### 5.4 Get Global Menu Items
- **Endpoint:** `GET /api/menu`
- **Auth Required:** No
- **Query Params (Optional):** `?restaurantId=rest-123`

---

## 🏷️ 6. Offers & Coupons

### 6.1 Get Active Offers
- **Endpoint:** `GET /api/offers/active`
- **Auth Required:** No
- **Query Params (Optional):** `?restaurantId=rest-123`

### 6.2 Validate Coupon
- **Endpoint:** `POST /api/coupons/validate`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "code": "WELCOME50",
    "restaurantId": "rest-123",
    "cartTotal": 500
  }
  ```

---

## 🛒 7. Orders & Checkout

### 7.1 Place New Order
- **Endpoint:** `POST /api/orders`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "restaurantId": "rest-123",
    "addressId": "addr_123",
    "items": [
      { "menuItemId": 1, "quantity": 2, "price": 200 }
    ],
    "subtotal": 400,
    "tax": 20,
    "deliveryFee": 30,
    "discount": 0,
    "total": 450,
    "paymentMethod": "online", // "online" or "cod"
    "instructions": "Leave at the door"
  }
  ```

### 7.2 Get Order History (My Orders)
- **Endpoint:** `GET /api/orders/user/:userId`
- **Auth Required:** Yes
- **Response:** Returns list of active and past orders for tracking.

### 7.3 Track Order (Live Route & ETA)
- **Endpoint:** `GET /api/orders/:orderId/tracking-route`
- **Auth Required:** Yes
- **Response:** Returns `polyline` for drawing map routes, and `ETA` data.

---

## 💳 8. Payments (Razorpay)

### 8.1 Create Razorpay Order
- **Endpoint:** `POST /api/payments/razorpay/create-order`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "amount": 450, // amount in INR
    "currency": "INR",
    "receipt": "receipt_ORD_123"
  }
  ```
- **Response:** Returns Razorpay `order_id` which must be passed to the Razorpay Android SDK (`Checkout.open(...)`).

### 8.2 Verify Payment (After SDK Success Callback)
- **Endpoint:** `POST /api/payments/razorpay/verify`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "razorpay_order_id": "order_xxx",
    "razorpay_payment_id": "pay_xxx",
    "razorpay_signature": "signature_xxx",
    "orderId": "ORD-123"
  }
  ```

---

## ⚡ 9. Real-time Socket.IO Events
For real-time delivery tracking and order status updates, connect your Android app using the **Socket.IO Android Client**.

- **Socket URL:** `wss://bnservice.online`
- **Connection Auth:** Send `{ token: '<jwt_token>' }` in the socket connection query.
- **Listen to Event:** `order:updated` - Triggered when order status changes or delivery partner updates location.
