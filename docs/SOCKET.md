# Hungrilla Socket.IO — Customer & Rider

**Date:** 26 August 2026  
**Audience:** Android (customer app + rider app)  
**Source of truth:** live backend (`backend/src/index.js`, `routes/orders.js`, `services/orderBroadcast.js`, `services/notificationService.js`)

This is the full socket list for **customer** and **delivery rider**. Vendor kitchen rooms are listed only so you do not confuse them with rider offers.

There is **no FCM** yet. If the app is killed, sockets are dead — use REST to refresh.

---

## 1. Connect

| | |
|---|---|
| Protocol | Socket.IO v4 (`socket.io-client`) |
| URL | Same host as API **without** `/api` (e.g. `https://your-domain.com`) |
| Path | `/socket.io` |
| Transports | `websocket`, then `polling` |
| Auth | JWT required. Handshake fails with `Authentication required.` / `Invalid or expired token.` / `User no longer exists.` |

Pass the **access token** (same JWT as REST) in either place:

```text
handshake.auth.token  = "Bearer <access_token>"
# or
handshake.query.token = "Bearer <access_token>"   // Bearer prefix optional
```

Web client uses `auth: { token: "Bearer <token>" }`. Android should do the same.

Reconnect on token refresh: disconnect, connect again with the new access token.

CORS origins are `ALLOWED_ORIGINS` (default `http://localhost:3000`, `http://localhost:4000`). Production must include the Android origin / native clients as needed.

---

## 2. Rooms (server joins you — client does not join)

On `connection`, the server always does:

```text
socket.join("user:{userId}")
socket.join("role:{role}")     // customer → role:customer
                               // delivery → role:delivery
```

| Room | Who is in it | Used for |
|---|---|---|
| `user:{userId}` | That one user | Almost all customer + assigned-rider events |
| `role:customer` | Every connected customer | **Not used** for order money/status today |
| `role:delivery` | Every connected rider | Fallback `rider:assigned` only if offered-rider list is empty. Also some **in-app notifications** (not the offer) |
| `role:admin` | Admins | Ignore in customer/rider apps |
| `restaurant:{restaurantId}` | Vendor sockets only | Ignore in customer/rider apps |

Customer and rider **do not** emit `vendor:subscribe`. That is vendor-only.

---

## 3. Events the client EMITS (client → server)

| Event | Who | Payload | What the server does |
|---|---|---|---|
| `delivery:location` | **Rider only** | See below | Saves GPS on the assigned order, then fans out `order:updated` (`eventType: location_updated`) |
| `vendor:subscribe` | Vendor only | `{ restaurantIds: string[] }` | Ignore in customer/rider apps |

### `delivery:location` payload

```json
{
  "orderId": "ORD-...",
  "location": {
    "lat": 23.3441,
    "lng": 85.3096,
    "updatedAt": "2026-08-26T10:30:00.000Z"
  }
}
```

**Server silently drops the emit unless all of these are true:**

- Socket role is `delivery`
- Rider `isOnline === true`
- Order exists and `deliveryPartnerId` is **this** rider
- Order status is one of: `confirmed`, `preparing`, `ready`, `ready_for_pickup`, `out_for_delivery`

If the socket is down, rider app should fall back to REST:

`PATCH /api/orders/:id/location` `{ lat, lng, updatedAt }` (same GPS gates).

Customer **never** emits location on this event.

---

## 4. Events the client LISTENS (server → client)

### 4.1 `order:updated` — main order bus

**Listen: Customer YES · Rider YES**

Emitted to:

- `user:{customerId}` always
- `user:{deliveryPartnerId}` if a rider is assigned
- `role:admin`
- `restaurant:{restaurantId}` (vendor)

**Envelope (always this shape):**

```json
{
  "eventType": "status_changed",
  "message": "Order ORD-... status updated to out_for_delivery.",
  "order": { },
  "timestamp": "2026-08-26T10:30:00.000Z"
}
```

`order` is the full order row (same fields as REST). For live map use `order.partnerCurrentLocation` (`{ lat, lng, updatedAt }`). For doorstep OTP use `order.deliveryVerificationCode` (6-digit after request; create-order may already store a 4-digit code).

#### `eventType` values and triggers

| `eventType` | Trigger (HTTP / socket) | Customer should | Rider should |
|---|---|---|---|
| `order_created` | `POST /api/orders` | Show “placed”, open tracking | Ignore (not assigned) |
| `status_changed` | `PATCH /api/orders/:id/status` **or** OTP confirm sets `delivered` | Update status UI / map | Update assigned-order UI |
| `eta_updated` | `PATCH /api/orders/:id/eta` (vendor/admin) | Refresh kitchen ETA | Optional |
| `payment_changed` | `PATCH /api/orders/:id/payment` **or** Razorpay verify/webhook | Mark paid / failed | Optional (COD vs prepaid) |
| `partner_assigned` | `POST /api/orders/:id/accept-broadcast` **or** `PATCH /api/orders/:id/assign` | Show rider name, start tracking | This rider: show as **My trip**. Other offered riders also get this on `user:{id}` via `order:updated` only if they are the assignee — **unassigned riders get `rider:assigned` instead** (see below) |
| `partner_unassigned` | `PATCH /api/orders/:id/unassign` (drop after accept) | Rider disappeared; wait for new offer | Assigned rider: trip gone (penalty may apply via REST) |
| `location_updated` | Rider emit `delivery:location` **or** `PATCH /api/orders/:id/location` | Move marker on map. **Do not** treat as a notification toast | Echo to assigned rider |
| `verification_requested` | `POST /api/orders/:id/delivery-verification/request` | Show **OTP** from `order.deliveryVerificationCode` | Rider already knows they requested it |
| `otp_verified` | `POST /api/orders/:id/delivery-verification/verify-only` | OTP accepted; wait for delivered | Unlock confirm-delivered if you split verify/confirm |
| `order_deleted` | `DELETE /api/orders/:id` (admin) | Remove order | Remove if assigned |
| `rider_broadcast` | Vendor ready / re-broadcast — **this `eventType` is sent only to the restaurant room**, not to customer/rider `user:` rooms | Ignore | Ignore on this event name; riders get **`rider:broadcast`** instead |

Status values you will see on `order.orderStatus`: `pending` → `confirmed` / `preparing` → `ready` / `ready_for_pickup` → `out_for_delivery` → `delivered` / `cancelled`.

Rider **cannot** mark `delivered` via status PATCH. Delivered only after OTP confirm.

---

### 4.2 `notification:new` — in-app notification tray

**Listen: Customer YES · Rider YES**

Saved to `notifications` table, then emitted to `user:{id}` and/or `role:{role}`.

```json
{
  "id": "uuid",
  "userId": "user-...",
  "role": null,
  "type": "new_order",
  "category": "orders",
  "priority": "medium",
  "title": "✅ Order #AB12CD Placed Successfully",
  "message": "Your order of ₹499 at ... has been sent to the kitchen.",
  "description": null,
  "read": false,
  "status": null,
  "actions": [],
  "deepLink": "/order-summary",
  "orderId": "ORD-...",
  "timestamp": "2026-08-26T10:30:00.000Z"
}
```

This is a **toast / inbox** event. It is **not** the live map. Prefer `order:updated` for status + GPS.

#### When it fires (customer `user:{id}`)

| Trigger | `type` (typical) | Title intent |
|---|---|---|
| Customer places order | `new_order` | Order placed, waiting kitchen |
| Vendor accepts (`confirmed` / `preparing`) | `order_accepted` | Cooking + ETA |
| Kitchen `ready` / `ready_for_pickup` | `general` | Packed, waiting rider |
| Rider marks `out_for_delivery` | `general` | Out for delivery (message may mention OTP) |
| OTP confirm / delivered | `otp_verified` | Delivered, rate food |
| Vendor/admin cancel | `order_cancelled` | Cancelled |
| Any `order:updated` except `location_updated` | same as `eventType` | Generic “Order Update” (duplicate of the bus) |

#### When it fires (rider)

| Trigger | Room | Meaning |
|---|---|---|
| Kitchen accepted / preparing | `role:delivery` (**all online+offline connected riders**) | “Order preparing at {restaurant}” — **this is NOT a pickup offer** |
| Kitchen ready, no rider yet | `role:delivery` (all riders) | “Waiting for a delivery partner” — **NOT the offer** |
| Kitchen ready, rider already assigned | `user:{riderId}` + `role:delivery` | Assigned rider: go pickup |
| Trip completed (OTP confirm) | `user:{riderId}` | Trip payout message |
| Generic `order:updated` with message | customer + admin only from `emitOrderEvent` (rider is **not** in that notification helper) | — |

**Android rider rule:** show Available-offers UI **only** from `rider:broadcast`. Do not create an offer card from `notification:new`.

---

### 4.3 `rider:broadcast` — live pickup offer

**Listen: Rider YES · Customer NO**

**Trigger:** Kitchen marks order `ready` (and no rider yet), or `POST /api/orders/:id/broadcast` (re-broadcast / widen radius once).

**Who receives it:** only riders who are **online**, **KYC approved**, and **within offer radius** of the restaurant GPS. Emitted to `user:{riderId}`, **not** to `role:delivery`.

Default window: **30 seconds** (`expiresAt` is epoch **milliseconds**).

```json
{
  "order": {
    "id": "ORD-...",
    "orderStatus": "ready",
    "restaurantId": "rest-...",
    "deliveryAddress": "...",
    "pinCode": "834001",
    "totalAmount": 499,
    "paymentMethod": "cod",
    "broadcastExpiresAt": 1756200000000,
    "broadcastRadiusKm": 5,
    "offerDistanceKm": 1.24,
    "offerRadiusKm": 5
  },
  "expiresAt": 1756200000000,
  "radiusKm": 5
}
```

Rider accepts via REST, not socket:

`POST /api/orders/:id/accept-broadcast`

Must still be online, KYC approved, live GPS, inside radius (+ 0.5 km grace). COD may be blocked if cash-in-bag cap is exceeded.

If nobody accepts before TTL, server emits `rider:expired`.

---

### 4.4 `rider:assigned` — offer closed, someone took it

**Listen: Rider YES (offered riders) · Customer NO** (customer gets `order:updated` / `partner_assigned`)

**Trigger:** A rider successfully `POST /api/orders/:id/accept-broadcast`.

```json
{
  "orderId": "ORD-...",
  "partnerId": "user-rider-who-won",
  "partnerName": "Ravi"
}
```

Sent to:

- Each rider who was in this broadcast’s offered list (`user:{riderId}`)
- If that list is empty, fallback `role:delivery` (legacy)
- Admin + restaurant rooms

**Rider app:** if `partnerId !== me`, remove this order from Available. If `partnerId === me`, move to Active trip. Confirm with REST order payload (`riderFee` snapshot is on the order).

Admin `PATCH /api/orders/:id/assign` does **not** emit `rider:assigned`; it only emits `order:updated` (`partner_assigned`).

---

### 4.5 `rider:expired` — offer timed out

**Listen: Rider YES (offered riders) · Customer NO**

**Trigger:** 30s broadcast timer fires and nobody accepted. Broadcast row cleared.

```json
{
  "orderId": "ORD-..."
}
```

Rider app: remove from Available. Vendor may re-broadcast (widens radius once).

---

### 4.6 Vendor-only (do not listen on customer/rider)

| Event | Who | Trigger |
|---|---|---|
| `order:new_for_vendor` | Restaurant room | New order notification dispatch |
| `vendor:subscribe` (emit) | Vendor | Join extra restaurant rooms |

---

## 5. Cheat sheet — what each app must implement

### Customer app — listen

| Event | Action |
|---|---|
| `order:updated` | Merge `payload.order` into local order. Drive status stepper + live map (`partnerCurrentLocation`). Show OTP on `verification_requested`. |
| `notification:new` | Inbox / local notification. Do not use as the only status source. |

### Customer app — emit

None required.

### Rider app — listen

| Event | Action |
|---|---|
| `rider:broadcast` | Available offer card + countdown to `expiresAt` |
| `rider:assigned` | Drop offer if another rider won; keep if you won |
| `rider:expired` | Drop offer |
| `order:updated` | Active trip status, GPS echo, OTP verify/confirm result, unassign |
| `notification:new` | Inbox only. **Not an offer.** |

### Rider app — emit

| Event | When |
|---|---|
| `delivery:location` | While **online** and assigned to an active (not delivered) order. Suggested ~5s. |

---

## 6. End-to-end (who fires what)

```text
Customer POST /api/orders
  → order:updated (order_created)     → customer
  → notification:new (new_order)      → customer + vendor + admin

Vendor PATCH status = preparing
  → order:updated (status_changed)    → customer
  → notification:new (order_accepted) → customer
  → notification:new                  → ALL role:delivery  (not an offer)

Vendor PATCH status = ready  (no rider yet)
  → startOrderBroadcast (30s, radius)
  → rider:broadcast                   → nearby online riders only
  → order:updated (status_changed)    → customer
  → notification:new                  → customer + (all delivery role)

Rider POST /api/orders/:id/accept-broadcast
  → rider:assigned                    → offered riders
  → order:updated (partner_assigned)  → customer + winning rider

Rider PATCH status = out_for_delivery
  → order:updated (status_changed)    → customer + rider
  → notification:new                  → customer

Rider emit delivery:location  (repeat)
  → order:updated (location_updated)  → customer + rider + admin
  (no notification:new)

Rider POST delivery-verification/request
  → order:updated (verification_requested) → customer (OTP on order)

Rider POST delivery-verification/confirm { code }
  → order:updated (status_changed delivered)
  → notification:new (otp_verified)   → customer + rider
```

---

## 7. Android listen list (copy-paste)

```text
CUSTOMER
  on  order:updated
  on  notification:new

RIDER
  on  rider:broadcast
  on  rider:assigned
  on  rider:expired
  on  order:updated
  on  notification:new
  emit delivery:location
```

That is the full customer + rider socket surface in this backend. No other Hungrilla events exist for these two roles.
