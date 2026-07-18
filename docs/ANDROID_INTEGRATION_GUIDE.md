# 📱 Hungrilla — Android App API Integration Guide

## Overview

This document is for the **Android developer** who will build the Hungrilla mobile app.
The backend is a **Node.js + Express** server with **Socket.IO** for real-time features.

---

## Base Configuration

```
BASE_URL     = https://yourdomain.com       (Production)
API_BASE_URL = https://yourdomain.com/api   (All REST calls)
WS_URL       = wss://yourdomain.com         (WebSocket for real-time)
```

---

## Authentication

All protected endpoints require a **Bearer Token** in the header:

```
Authorization: Bearer <jwt_token>
```

The token is received after login/signup and must be stored securely 
(e.g., Android `EncryptedSharedPreferences`).

**Token expiry:** 7 days. After expiry, user must login again.
*(Phase 1 will add refresh token support)*

---

## User Roles

| Role | Description |
|---|---|
| `customer` | Can browse menu, place orders, track delivery |
| `delivery` | Can view/accept assigned orders, update location |
| `admin` | Full platform access |

---

## 🔐 AUTH APIs

### POST `/api/auth/login`
Login with username/password.

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "mypassword",
  "expectedRole": "customer"    // Optional: "customer", "delivery", "admin"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "user-1234567890-123",
    "name": "John Doe",
    "username": "john_doe",
    "role": "customer",
    "phone": "9876543210",
    "currentLocation": null
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400` — Missing username or password
- `401` — Invalid credentials

---

### POST `/api/auth/signup`
Register a new customer or delivery account.

**Request Body:**
```json
{
  "name": "John Doe",
  "username": "john_doe",
  "password": "mypassword123",
  "role": "customer",           // "customer" or "delivery" only
  "phone": "9876543210"
}
```
  
**Response (201):**
```json
{
  "user": { ...same as login... },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400` — Validation error (name too short, weak password, etc.)
- `409` — Username already taken

---

### GET `/api/auth/me`
Get current logged-in user info.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "user": {
    "id": "user-1234567890-123",
    "name": "John Doe",
    "username": "john_doe",
    "role": "customer",
    "phone": "9876543210",
    "currentLocation": null
  }
}
```

---

## 🍔 MENU APIs

### GET `/api/menu`
Get all menu items. **No auth required.**

**Response (200):**
```json
{
  "items": [
    {
      "id": 1,
      "name": "Margherita Pizza",
      "description": "Classic cheese and tomato sauce",
      "price": 299,
      "category": "Pizza",
      "rating": 4.5,
      "image": "https://images.unsplash.com/...",
      "vegOrNonVeg": "Veg",
      "stock": 20,
      "isAvailable": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### GET `/api/menu/:id`
Get single menu item by ID. **No auth required.**

**Response (200):**
```json
{
  "item": { ...single item object... }
}
```

---

## 📦 ORDER APIs

### POST `/api/orders`
Place a new order.

**Roles:** `customer`, `admin`
**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "userId": "user-1234567890-123",
  "customerName": "John Doe",
  "customerPhone": "9876543210",
  "customerLocation": {
    "lat": 28.6139,
    "lng": 77.2090
  },
  "items": [
    {
      "id": 1,
      "name": "Margherita Pizza",
      "price": 299,
      "quantity": 2
    }
  ],
  "subtotal": 598,
  "deliveryCharge": 49,
  "totalAmount": 647,
  "deliveryAddress": "123 Main Street, Connaught Place",
  "pinCode": "110001",
  "paymentMethod": "cod",      // "cod" or "online"
  "paymentStatus": "pending",
  "orderStatus": "placed"
}
```

**Response (201):**
```json
{
  "order": {
    "id": "order-1234567890-123",
    "userId": "user-1234567890-123",
    "customerName": "John Doe",
    "items": [...],
    "totalAmount": 647,
    "orderStatus": "placed",
    "paymentStatus": "pending",
    "createdAt": "2026-06-03T06:00:00.000Z",
    ...
  }
}
```

---

### GET `/api/orders/user/:userId`
Get all orders for a customer.

**Roles:** `customer` (own orders only), `admin`
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "orders": [ ...array of order objects... ]
}
```

---

### GET `/api/orders/partner/:partnerId`
Get all orders assigned to a delivery partner.

**Roles:** `delivery` (own orders), `admin`
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "orders": [ ...array of order objects... ]
}
```

---

### PATCH `/api/orders/:id/status`
Update order status.

**Roles:** `admin`, `delivery`
**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "status": "out_for_delivery"
}
```

**Valid statuses:**
- `placed` → `confirmed` → `preparing` → `ready` → `out_for_delivery` → `delivered`
- `cancelled` (from any state, admin only)

**Delivery partner can only set:** `out_for_delivery`

---

### PATCH `/api/orders/:id/payment`
Update payment status.

**Roles:** `admin`, `delivery`
**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "status": "paid"
}
```

**Valid statuses:** `pending`, `paid`, `failed`, `refunded`
**Delivery partner can only set:** `paid` (for COD collection)

---

### PATCH `/api/orders/:id/assign`
Assign order to a delivery partner.

**Roles:** `admin`, `delivery` (self-assign)
**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "partnerId": "delivery-partner-user-id",
  "partnerName": "Raju Kumar"
}
```

---

### PATCH `/api/orders/:id/unassign`
Unassign delivery partner from order.

**Roles:** `admin`, `delivery` (own orders)

**Request Body:**
```json
{
  "partnerId": "delivery-partner-user-id"
}
```

---

### PATCH `/api/orders/:id/location`
Update delivery partner's current GPS location (REST fallback).

**Roles:** `admin`, `delivery`

**Request Body:**
```json
{
  "lat": 28.6139,
  "lng": 77.2090,
  "updatedAt": "2026-06-03T06:00:00.000Z"
}
```

> ⚡ **Prefer WebSocket** (`delivery:location` event) for real-time location updates instead of this REST endpoint.

---

## 🚦 DELIVERY VERIFICATION (OTP) APIs

### POST `/api/orders/:id/delivery-verification/request`
Generate OTP for delivery verification.

**Roles:** `delivery` only
**Condition:** Order must be `out_for_delivery`

**Response (200):**
```json
{
  "order": {
    ...order object with deliveryVerificationCode set...
  }
}
```

> The OTP is sent to the customer via socket event (in-app notification).
> Customer shows OTP to delivery partner.

---

### POST `/api/orders/:id/delivery-verification/confirm`
Confirm delivery using OTP.

**Roles:** `delivery` only

**Request Body:**
```json
{
  "code": "123456"
}
```

**Response (200):**
```json
{
  "order": {
    ...order with status "delivered"...
  }
}
```

**Error:** `400` — Invalid OTP, or COD payment not collected

---

## 🗺️ DELIVERY ZONES API

### GET `/api/delivery-zones`
Get all serviceable areas. **No auth required.**

**Response (200):**
```json
{
  "zones": [
    {
      "id": "zone-1",
      "pinCode": "110001",
      "areaName": "Connaught Place",
      "charge": 49.00,
      "isActive": true
    }
  ]
}
```

---

## 📍 USER LOCATION API

### PATCH `/api/users/:id/location`
Update user's current location.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "lat": 28.6139,
  "lng": 77.2090,
  "updatedAt": "2026-06-03T06:00:00.000Z"
}
```

---

## 🏥 Health Check

### GET `/api/health`
Check if server is running. **No auth required.**

**Response (200):**
```json
{ "ok": true }
```

---

## ⚡ REAL-TIME: WebSocket (Socket.IO)

### Connection

```javascript
// Connect with JWT token
const socket = io("wss://yourdomain.com", {
  auth: { token: "Bearer <jwt_token>" }
});
```

### Joining Rooms
After connection, the server automatically joins you to:
- `user:{userId}` — personal room (your orders)
- `role:{role}` — role room (e.g., `role:delivery`, `role:admin`)

---

### Event: `delivery:location` (EMIT → Server)
**Direction:** Client → Server
**Role:** `delivery` only
**Purpose:** Send live GPS location

```javascript
socket.emit("delivery:location", {
  orderId: "order-1234567890-123",
  location: {
    lat: 28.6139,
    lng: 77.2090,
    updatedAt: new Date().toISOString()
  }
});
```

---

### Event: `order:updated` (LISTEN ← Server)
**Direction:** Server → Client
**Purpose:** All order updates (status changes, location, OTP, etc.)

```javascript
socket.on("order:updated", (payload) => {
  console.log(payload.eventType);  // "order_created", "status_changed", etc.
  console.log(payload.order);      // Updated order object
  console.log(payload.message);    // Human-readable message
  console.log(payload.timestamp);  // ISO timestamp
});
```

**Event Types in `eventType` field:**

| eventType | Trigger |
|---|---|
| `order_created` | New order placed |
| `status_changed` | Order status updated |
| `payment_changed` | Payment status updated |
| `partner_assigned` | Delivery partner assigned |
| `partner_unassigned` | Delivery partner removed |
| `location_updated` | Partner GPS updated |
| `otp_requested` | Delivery OTP generated |
| `delivered` | Order delivered |

**Who receives the event:**
- `role:admin` — all admins always receive
- `role:delivery` — all delivery partners receive (to pick unassigned orders)
- `user:{customerId}` — specific customer receives their order updates

---

## 📱 Android Developer Quick Start

### 1. Dependencies (Gradle)
```gradle
// Retrofit for REST APIs
implementation 'com.squareup.retrofit2:retrofit:2.9.0'
implementation 'com.squareup.retrofit2:converter-gson:2.9.0'

// Socket.IO for real-time
implementation 'io.socket:socket.io-client:2.1.0'

// OkHttp for HTTP
implementation 'com.squareup.okhttp3:okhttp:4.11.0'

// Secure storage for JWT
implementation 'androidx.security:security-crypto:1.1.0-alpha06'
```

### 2. Retrofit Setup
```kotlin
val retrofit = Retrofit.Builder()
    .baseUrl("https://yourdomain.com/api/")
    .addConverterFactory(GsonConverterFactory.create())
    .client(OkHttpClient.Builder()
        .addInterceptor { chain ->
            val token = getStoredToken() // from EncryptedSharedPreferences
            val request = chain.request().newBuilder()
                .addHeader("Authorization", "Bearer $token")
                .build()
            chain.proceed(request)
        }
        .build())
    .build()
```

### 3. Socket.IO Setup
```kotlin
val opts = IO.Options().apply {
    auth = mapOf("token" to "Bearer $jwtToken")
}
val socket = IO.socket("wss://yourdomain.com", opts)
socket.connect()

// Listen for order updates
socket.on("order:updated") { args ->
    val payload = args[0] as JSONObject
    val eventType = payload.getString("eventType")
    val order = payload.getJSONObject("order")
    // Handle update on main thread
    runOnUiThread { updateUI(eventType, order) }
}

// Send location (delivery app)
val locationData = JSONObject().apply {
    put("orderId", currentOrderId)
    put("location", JSONObject().apply {
        put("lat", currentLat)
        put("lng", currentLng)
        put("updatedAt", ISO8601.now())
    })
}
socket.emit("delivery:location", locationData)
```

### 4. Token Storage (Secure)
```kotlin
// Store token
val encryptedPrefs = EncryptedSharedPreferences.create(
    "hungrilla_prefs",
    MasterKey.Builder(context).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build(),
    context,
    EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
    EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
)
encryptedPrefs.edit().putString("jwt_token", token).apply()
```

---

## 🗂️ Customer App — Screen to API Mapping

| Screen | APIs Used |
|---|---|
| Splash / Auth Check | `GET /api/auth/me` |
| Login Screen | `POST /api/auth/login` |
| Signup Screen | `POST /api/auth/signup` |
| Menu/Home Screen | `GET /api/menu` |
| Menu Item Detail | `GET /api/menu/:id` |
| Check Delivery Zone | `GET /api/delivery-zones` |
| Cart Screen | (local state — no API) |
| Checkout Screen | `POST /api/orders` |
| Order History | `GET /api/orders/user/:userId` |
| Order Tracking | `GET /api/orders/user/:userId` + WebSocket `order:updated` |
| Profile Screen | `GET /api/auth/me` |

---

## 🚚 Delivery App — Screen to API Mapping

| Screen | APIs Used |
|---|---|
| Login | `POST /api/auth/login` (role: delivery) |
| Available Orders | `GET /api/orders` → filter `deliveryPartnerId = null` |
| My Orders | `GET /api/orders/partner/:partnerId` |
| Accept Order | `PATCH /api/orders/:id/assign` |
| Update Status | `PATCH /api/orders/:id/status` |
| Collect Payment (COD) | `PATCH /api/orders/:id/payment` |
| Request OTP | `POST /api/orders/:id/delivery-verification/request` |
| Confirm Delivery | `POST /api/orders/:id/delivery-verification/confirm` |
| Live Location | WebSocket `delivery:location` emit |

---

## Error Handling

All error responses follow this format:
```json
{
  "message": "Human-readable error description"
}
```

| HTTP Code | Meaning |
|---|---|
| `200` | Success |
| `201` | Created successfully |
| `400` | Bad request (validation error) |
| `401` | Not authenticated (missing/expired token) |
| `403` | Forbidden (wrong role) |
| `404` | Resource not found |
| `409` | Conflict (duplicate, e.g. username taken) |
| `500` | Server error |

---

## 📞 Contact
For API questions or issues, contact the backend developer.
Always test with Postman first using the provided `api_collection.json`.
