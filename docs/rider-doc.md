# Hungrilla Rider / Delivery Partner API & Socket Documentation

Comprehensive specification for the **Hungrilla Rider (Delivery Partner) Mobile Application**. Contains all REST API endpoints, real-time Socket.IO dispatch protocols, live GPS streaming, and delivery completion workflows.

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
  Authorization: Bearer <rider_jwt_token>
  Content-Type: application/json
  ```

---

## 2. Authentication, KYC & Status Management

### 2.1 Rider Login / Verification
- **POST** `/auth/login` or `/auth/otp/verify` — Authenticate delivery partner
- **GET** `/delivery/profile` — Fetch rider details, active status, KYC status, and vehicle info

### 2.2 Duty Status (Online / Offline Toggle)
- **Method:** `PATCH`
- **Endpoint:** `/delivery/status`
- **Request:**
  ```json
  {
    "isOnline": true,
    "currentLocation": {
      "lat": 12.9716,
      "lng": 77.5946,
      "updatedAt": "2026-09-26T10:00:00Z"
    }
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "isOnline": true,
    "message": "You are now online to receive delivery requests."
  }
  ```

---

## 3. Delivery Order Dispatch & Broadcast Protocol

### 3.1 Order Broadcast Offer Lifecycle

```text
Kitchen marks order "ready"
  ├── Server starts 30s broadcast window
  └── Emits "rider:broadcast" to nearby online KYC-approved riders
        │
        ├── Rider taps "Accept" -> POST /api/orders/:id/accept-broadcast
        │     ├── Winning rider gets order assigned
        │     └── Server emits "rider:assigned" to close other riders' offer cards
        │
        └── If 30s timer expires without acceptance:
              └── Server emits "rider:expired" -> Clears offer card
```

### 3.2 Accept Broadcast Order
- **Method:** `POST`
- **Endpoint:** `/orders/:orderId/accept-broadcast`
- **Request Body:** `{}`
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Order accepted successfully",
    "order": {
      "id": "ORD-12345",
      "orderStatus": "ready_for_pickup",
      "restaurantId": "rest-1",
      "pickupAddress": "Paradise Biryani, MG Road",
      "deliveryAddress": "Flat 402, Sunshine Heights",
      "totalAmount": 652.90,
      "riderFee": 45.00,
      "paymentMethod": "online"
    }
  }
  ```

### 3.3 List Active Assigned Orders
- **Method:** `GET`
- **Endpoint:** `/orders/partner/:partnerId`
- **Response (200 OK):**
  ```json
  {
    "orders": [
      {
        "id": "ORD-12345",
        "orderStatus": "ready_for_pickup",
        "restaurantName": "Paradise Biryani",
        "customerName": "Rahul Kumar",
        "customerPhone": "9876543210",
        "deliveryAddress": "Flat 402, Sunshine Heights",
        "totalAmount": 652.90
      }
    ]
  }
  ```

---

## 4. Delivery Execution & Doorstep OTP Handover

### 4.1 Update Order Status to "Out for Delivery"
- **Method:** `PATCH`
- **Endpoint:** `/orders/:orderId/status`
- **Request:**
  ```json
  {
    "orderStatus": "out_for_delivery"
  }
  ```

### 4.2 Stream Live GPS Location (Every 5-10s)
1. **Via Socket.IO (Primary):**
   - **Event:** `delivery:location`
   - **Payload:**
     ```json
     {
       "orderId": "ORD-12345",
       "location": {
         "lat": 12.9730,
         "lng": 77.5960,
         "updatedAt": "2026-09-26T10:20:00Z"
       }
     }
     ```
2. **Via REST (Fallback when socket disconnected):**
   - **Method:** `PATCH`
   - **Endpoint:** `/orders/:orderId/location`
   - **Request:**
     ```json
     {
       "lat": 12.9730,
       "lng": 77.5960,
       "updatedAt": "2026-09-26T10:20:00Z"
     }
     ```

### 4.3 Doorstep Delivery OTP Verification
To prevent fraudulent deliveries, riders cannot set `orderStatus: "delivered"` directly. They must verify the customer's OTP code.

1. **Request / Resend OTP to Customer:**
   - **Method:** `POST`
   - **Endpoint:** `/orders/:orderId/delivery-verification/request`
   - **Response:**
     ```json
     {
       "success": true,
       "message": "Verification code sent to customer"
     }
     ```

2. **Confirm OTP & Complete Delivery:**
   - **Method:** `POST`
   - **Endpoint:** `/orders/:orderId/delivery-verification/confirm`
   - **Request:**
     ```json
     {
       "code": "4821"
     }
     ```
   - **Response (200 OK):**
     ```json
     {
       "success": true,
       "message": "Delivery verified and order completed",
       "order": {
         "id": "ORD-12345",
         "orderStatus": "delivered",
         "deliveredAt": "2026-09-26T10:35:00Z"
       }
     }
     ```

---

## 5. Real-Time Socket.IO Protocol for Riders

### 5.1 Connection Configuration
```typescript
import { io } from "socket.io-client";

const socket = io("https://hungrilla.com", {
  path: "/socket.io",
  auth: { token: `Bearer ${riderAccessToken}` },
  query: { token: `Bearer ${riderAccessToken}` },
  transports: ["polling", "websocket"],
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 2000,
});
```

### 5.2 Rider Socket Events Matrix

| Event | Direction | Purpose | Action in Rider App |
|---|---|---|---|
| `rider:broadcast` | Server -> Client | New pickup request within radius | Display 30s countdown offer card |
| `rider:assigned` | Server -> Client | Offer accepted by a rider | If `partnerId !== me`, dismiss card |
| `rider:expired` | Server -> Client | Offer timed out without acceptance | Dismiss offer card |
| `order:updated` | Server -> Client | Trip status changed / unassigned | Update active trip UI |
| `notification:new`| Server -> Client | General rider announcements / earnings | Show notification toast / inbox |
| `delivery:location`| Client -> Server | Stream current rider GPS location | Emit every ~5s while trip is active |

---

## 6. Earnings, Payouts & Cash on Delivery (COD)

- **GET** `/delivery/earnings` — View today's trips, daily total, and weekly payout breakdown
- **GET** `/delivery/wallet` — View current wallet balance and pending cash in hand
- **POST** `/delivery/cash-deposit` — Record cash-in-hand deposit reconciliation
