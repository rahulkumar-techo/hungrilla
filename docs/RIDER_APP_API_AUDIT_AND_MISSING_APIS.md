# 🚴 Hungrilla Rider App — API Audit, Live Probe & Missing APIs Report

> **Target Project:** `E:\hungrilla-rider`  
> **Backend Tested:** `https://bnservice.online`  
> **Date:** September 12, 2026  
> **Auth Account Used:** `delivery1` (`role: delivery`)  

---

## 📑 Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [Live Rider API Test & Probe Matrix](#2-live-rider-api-test--probe-matrix)
3. [Major Missing & Broken Features in Rider Ecosystem](#3-major-missing--broken-features-in-rider-ecosystem)
   - [A. Revenue, Earnings & COD Deposits](#a-revenue-earnings--cod-deposits)
   - [B. Map Sharing, Navigation & Live Geofencing](#b-map-sharing-navigation--live-geofencing)
   - [C. Push Notifications & Background Siren Alerts](#c-push-notifications--background-siren-alerts)
   - [D. Order Broadcasts & Dispatch Fallback](#d-order-broadcasts--dispatch-fallback)
   - [E. Rider Shifts, Duty Hours & Breaks](#e-rider-shifts-duty-hours--breaks)
   - [F. Emergency SOS, Safety & Rider Support](#f-emergency-sos-safety--rider-support)
4. [Frontend File Review (`E:\hungrilla-rider`)](#4-frontend-file-review-ehungrilla-rider)
5. [Complete Target API Contracts Specification](#5-complete-target-api-contracts-specification)

---

## 1. Executive Summary

A comprehensive investigation of `E:\hungrilla-rider` source code was performed and live test probes were executed against `https://bnservice.online` using delivery credentials (`delivery1` / `delivery123`).

### Key Highlights:
- **Online/Offline Status & Profile:** ✅ Working (`PATCH /api/users/:id/online-status`, `PATCH /api/users/:id/location`).
- **Assigned Orders & Status:** ✅ Working (`GET /api/orders/partner/:id`, `PATCH /api/orders/:id/status`).
- **OTP Delivery Handover:** ✅ Working (`POST /api/orders/:id/delivery-verification/request`, `confirm`).
- **Earnings & Revenue:** ❌ **Broken / Missing Backend Endpoints** — `GET /api/delivery/earnings` and `GET /api/delivery/goals/today` return SPA fallback HTML (404), causing the Rider Home dashboard stats to fail silently.
- **COD Cash Deposit:** ❌ **No Backend Endpoint** — Rider app has a deposit UI card (`RiderDepositCard.tsx`), but no backend API exists for cash handovers.
- **Map Sharing & Push Notifications:** ❌ **Missing Endpoints** — Device token registration, emergency SOS, and live web tracking links are not implemented on the backend.

---

## 2. Live Rider API Test & Probe Matrix

| Category | Endpoint | Method | Live Status | Live Probe Result / Behavior |
| :--- | :--- | :---: | :---: | :--- |
| **Auth** | `/api/auth/login` | `POST` | `200 OK` | ✅ Working (`delivery1` logged in as role `delivery`) |
| **Duty** | `/api/users/:id/online-status` | `PATCH` | `200 OK` | ✅ Working (Toggles rider availability on/off) |
| **Duty** | `/api/users/:id/location` | `PATCH` | `200 OK` | ✅ Working (Updates rider idle GPS coordinates) |
| **Duty** | `/api/users/:id/profile` | `PATCH` | `200 OK` | ✅ Working (Rider profile info) |
| **Revenue** | `/api/delivery/earnings` | `GET` | `200 HTML` | ❌ **Missing on Backend** (Returns SPA fallback HTML) |
| **Revenue** | `/api/delivery/goals/today` | `GET` | `200 HTML` | ❌ **Missing on Backend** (Daily target/goal progress 404) |
| **Revenue** | `/api/delivery/payouts` | `GET` | `200 HTML` | ❌ **Missing on Backend** (Bank transfer payouts history) |
| **Revenue** | `/api/delivery/cash-deposits` | `GET/POST`| `200 HTML` | ❌ **Missing on Backend** (COD deposit requests) |
| **Orders** | `/api/orders/partner/:riderId` | `GET` | `200 OK` | ✅ Working (Assigned active & delivered trips) |
| **Orders** | `/api/orders/broadcasts` | `GET` | `200 HTML` | ❌ **Missing on Backend** (Broadcast orders REST fallback) |
| **Orders** | `/api/orders/:id/accept-broadcast` | `POST` | `409 / 200` | ✅ Working (Validates and accepts broadcast order) |
| **Orders** | `/api/orders/:id/location` | `PATCH` | `200 / 403` | ✅ Working (Updates real-time GPS during active order) |
| **Orders** | `/api/orders/:id/status` | `PATCH` | `200 OK` | ✅ Working (`out_for_delivery`, `arrived`, `delivered`) |
| **Orders** | `/api/orders/:id/payment` | `PATCH` | `200 OK` | ✅ Working (Marks COD collected as `paid`) |
| **OTP** | `/api/orders/:id/delivery-verification/request` | `POST` | `200 OK` | ✅ Working (Sends 6-digit OTP to customer) |
| **OTP** | `/api/orders/:id/delivery-verification/verify-only` | `POST` | `200 OK` | ✅ Working (Validates OTP prior to handover) |
| **OTP** | `/api/orders/:id/delivery-verification/confirm` | `POST` | `200 OK` | ✅ Working (Completes order delivery with OTP) |
| **Tracking**| `/api/orders/:id/tracking-route` | `GET` | `400/404` | ⚠️ Requires both Customer & Rider active GPS |
| **Map** | `/api/delivery/share-location` | `POST` | `404 Not Found` | ❌ **Missing on Backend** (Public live tracking web link) |
| **Push** | `/api/notifications/register-token` | `POST` | `404 Not Found` | ❌ **Missing on Backend** (Expo Push Token registration) |
| **Notifs** | `/api/notifications` | `GET` | `200 OK` | ✅ Working |
| **Notifs** | `/api/notifications/read-all` | `PATCH` | `200 OK` | ✅ Working |
| **Safety** | `/api/delivery/emergency-sos` | `POST` | `404 Not Found` | ❌ **Missing on Backend** (Rider SOS emergency trigger) |
| **Support**| `/api/support/tickets` | `POST` | `404 Not Found` | ❌ **Missing on Backend** (Breakdown/accident ticket) |

---

## 3. Major Missing & Broken Features in Rider Ecosystem

### A. Revenue, Earnings & COD Deposits
1. **`GET /api/delivery/earnings` (P0 - Critical)**
   - Returns today's earnings, weekly total, trip pay, customer tips, surge incentives, and penalties.
2. **`GET /api/delivery/goals/today` (P0 - Critical)**
   - Used by `GoalProgressCard.tsx` (e.g. *Target: 12 orders → Completed: 8 orders → Bonus: ₹150*).
3. **`GET /api/delivery/payouts` (P1 - High)**
   - Weekly automated bank settlements, UTR reference number, and payout status (Pending / Processed).
4. **`POST /api/delivery/cash-deposits` & `GET /api/delivery/cash-deposits` (P0 - Critical)**
   - When a rider collects Cash on Delivery (COD), it accumulates in `cashInHand`.
   - Rider needs to submit a deposit request (via UPI / Admin Hub cash drop) to reset their COD limit.

---

### B. Map Sharing, Navigation & Live Geofencing
1. **`POST /api/delivery/share-location` (P1 - High)**
   - Generates an encrypted, temporary public live tracking URL (e.g., `https://track.hungrilla.com/live/ord_123`) shareable via WhatsApp/SMS.
2. **Turn-by-Turn Navigation Intent & Route Optimization**
   - Native integration for opening Google Maps / Apple Maps / Waze with exact restaurant and customer coordinates (`geo:lat,lng?q=destination`).
3. **`POST /api/orders/:id/geofence-arrival` (P1 - High)**
   - Automatic detection when the rider enters within 50m of the restaurant or customer drop point (`arrived_at_pickup`, `arrived_at_doorstep`).

---

### C. Push Notifications & Background Siren Alerts
1. **`POST /api/notifications/register-token` (P0 - Critical)**
   - Register FCM / Expo Push Token with `role: "delivery"`.
2. **High-Priority Wake-Up Push Payloads**
   - When an order is broadcasted, push notifications must use `priority: "high"`, `sound: "order_alert.mp3"`, and screen wake-lock so riders never miss delivery requests when the phone is locked.

---

### D. Order Broadcasts & Dispatch Fallback
1. **`GET /api/delivery/broadcasts` (P0 - Critical)**
   - REST polling endpoint as a fallback when Socket.IO disconnects.
2. **`POST /api/orders/:id/reject-broadcast` (P1 - High)**
   - Allows a rider to explicitly decline an order, instantly re-routing the broadcast to the next nearest rider.

---

### E. Rider Shifts, Duty Hours & Breaks
1. **`POST /api/delivery/shifts/clock-in` & `POST /api/delivery/shifts/clock-out` (P1 - High)**
   - Tracks total online hours, idle time, and active delivery time for minimum hourly guarantees.
2. **`POST /api/delivery/shifts/pause-break` (P2 - Medium)**
   - Temporary 15–30 minute break mode to stop incoming broadcasts without completely clocking out.

---

### F. Emergency SOS, Safety & Rider Support
1. **`POST /api/delivery/emergency-sos` (P0 - Critical Safety Feature)**
   - Instantly broadcasts rider's live GPS coordinates, battery level, and emergency alert to the admin dispatch room and emergency contacts.
2. **`POST /api/delivery/incident-report` (P1 - High)**
   - Vehicle breakdown, tire puncture, or road accident report to automatically unassign active orders and dispatch a replacement rider.

---

## 4. Frontend File Review (`E:\hungrilla-rider`)

| File Path | Issues / Required Changes |
| :--- | :--- |
| `src/api/driver.api.ts` | Endpoints `getEarnings()` and `getRiderGoal()` are defined, but backend is returning 404 HTML. Needs backend route alignment. |
| `src/hooks/userRider.ts` | `useRiderEarnings` and `useRiderGoals` lack fallback mock data when backend responds with 404. |
| `src/components/RiderDepositCard.tsx` | Has a complete UI for submitting cash deposits, but no API function is wired to the `onDeposit` prop in `RiderHomeScreen.tsx`. |
| `src/screens/RiderSupportScreen.tsx` | SOS button has no API hook attached (`POST /api/delivery/emergency-sos` needs to be linked). |
| `src/services/sound.service.ts` | Sound alerts are played locally, but need FCM data-message trigger when app is killed/backgrounded. |

---

## 5. Complete Target API Contracts Specification

### 1. Rider Earnings & Financial Summary
```http
GET /api/delivery/earnings
Authorization: Bearer <rider_jwt>
```
**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "todayEarnings": 850.00,
    "weeklyEarnings": 5420.00,
    "totalTripsToday": 11,
    "totalHoursOnline": 6.5,
    "breakdown": {
      "basePay": 660.00,
      "distanceIncentive": 120.00,
      "customerTips": 70.00,
      "bonuses": 50.00,
      "penalties": 0.00
    },
    "cashInHand": 1240.00,
    "maxCodLimit": 3000.00
  }
}
```

---

### 2. Today's Delivery Goal Progress
```http
GET /api/delivery/goals/today
Authorization: Bearer <rider_jwt>
```
**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "goalId": "goal_today",
    "targetTrips": 15,
    "completedTrips": 11,
    "targetBonus": 200.00,
    "progressPercentage": 73.3,
    "expiresAt": "2026-09-12T23:59:59Z"
  }
}
```

---

### 3. COD Cash Deposit Submission
```http
POST /api/delivery/cash-deposits
Authorization: Bearer <rider_jwt>
Content-Type: application/json

{
  "amount": 1000.00,
  "paymentMethod": "UPI",
  "transactionReference": "UPI_REF_9812739812"
}
```
**Response (201 Created):**
```json
{
  "success": true,
  "message": "Deposit request recorded and verified.",
  "data": {
    "depositId": "DEP-981237",
    "amountDeposited": 1000.00,
    "remainingCashInHand": 240.00,
    "status": "approved"
  }
}
```

---

### 4. Share Live Map Tracking Link
```http
POST /api/delivery/share-location
Authorization: Bearer <rider_jwt>
Content-Type: application/json

{
  "orderId": "ORD-1789213850084-580"
}
```
**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "trackingUrl": "https://hungrilla.com/track/ORD-1789213850084-580?token=live_ab876c5",
    "shortUrl": "https://hun.gr/t/78a9c",
    "expiresInMinutes": 60
  }
}
```

---

### 5. Emergency SOS Trigger
```http
POST /api/delivery/emergency-sos
Authorization: Bearer <rider_jwt>
Content-Type: application/json

{
  "lat": 28.6139,
  "lng": 77.2090,
  "batteryPercentage": 45,
  "activeOrderId": "ORD-1789213850084-580"
}
```
**Response (200 OK):**
```json
{
  "success": true,
  "message": "Emergency broadcast dispatched to admin emergency desk and contacts.",
  "incidentId": "INC-SOS-99128"
}
```

---

### 6. Register Push Device Token
```http
POST /api/notifications/register-token
Authorization: Bearer <rider_jwt>
Content-Type: application/json

{
  "token": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "deviceType": "android",
  "appVersion": "1.0.0"
}
```
**Response (200 OK):**
```json
{
  "success": true,
  "message": "Push notification token registered successfully."
}
```
