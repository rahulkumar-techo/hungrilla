# 🔄 Hungrilla — Complete App Flow & Screen Guide

> **Android Developer ke liye** — Poora user journey screen-by-screen.
> Website ke saath match karta hua flow.

---

## 👥 TEEN ALAG APPS (Ek Codebase)

```
Hungrilla Platform
├── 📱 Customer App  → Food browse, order, track
├── 🚴 Delivery App  → Orders accept, GPS share, deliver
└── 🖥️ Admin Web     → Web only (Android mein nahi)
```

---

## 📱 CUSTOMER APP — COMPLETE FLOW

### Flow Diagram
```
App Launch
    │
    ├─[Token hai?]── YES ──► GET /api/auth/me
    │                              │
    │                         [Valid?]── NO ──► Login Screen
    │                              │
    │                             YES
    │                              │
    └─[No Token] ──────────► Home Screen (Unauthenticated browse allowed)
                                   │
```

---

### Screen 1 — Splash / Auth Check
```
Purpose:     Token check + auto-login
API:         GET /api/auth/me
Duration:    1-2 seconds
Next:        → Home (if valid token)
             → Login (if no/expired token)
```

---

### Screen 2 — Login Screen
```
Purpose:     Username + Password login
API:         POST /api/auth/login
Fields:      username, password
On Success:  Save JWT token → Go to Home
On Error:    Show red error toast
```
**Design:**
- Dark navy background with gradient
- Logo centered with tagline
- White card with input fields
- Red gradient "Login" button
- "New user? Sign Up" link

---

### Screen 3 — Signup Screen
```
Purpose:     New customer registration
API:         POST /api/auth/signup
Fields:      name, username, password, phone
Role:        Always "customer"
On Success:  Auto login → Home
On Error:    Username taken → 409 error
```

---

### Screen 4 — Home Screen (Landing)
```
Purpose:     App entry point — discovery
APIs:        None (static + cached)
Sections:
  - Hero banner with search bar
  - Quick category chips (Pizza, Burger, Rolls...)
  - Featured dishes
  - "Why Choose Us" features
  - Footer
```
**Design:**
- Full-screen hero image with dark overlay
- Floating food emojis (🍕 🍔 🌮 🍜)
- Stats bar: "500+ Dishes | 30 Min | 4.9★"
- Red "Explore Restaurants" button
- White "Order Now" ghost button

---

### Screen 5 — Restaurant List
```
Purpose:     Browse all restaurants
API:         GET /api/restaurants
Shows:       Name, cuisine, rating, delivery time
Filters:     Category, cuisine type
Search:      Text search
```
**Design:**
- Grid/List toggle
- Card with restaurant image
- Rating badge (yellow star)
- Cuisine chips below name

---

### Screen 6 — Restaurant Detail
```
Purpose:     Restaurant ka full menu
APIs:
  - GET /api/restaurants/:id
  - GET /api/restaurants/:id/menu
  - GET /api/restaurants/:id/reviews
Shows:
  - Banner image + info
  - Menu items by category
  - Customer reviews
  - "Add to Cart" button on each item
```

---

### Screen 7 — Menu Page (All Items)
```
Purpose:     Full menu across all restaurants
API:         GET /api/menu
Filters:     Category, Veg/NonVeg, Price
Search:      Text search on menu items
```

---

### Screen 8 — Dish Detail
```
Purpose:     Single dish detail
API:         GET /api/menu/:id
Shows:
  - Large image
  - Name, description, price
  - Veg/NonVeg badge
  - Rating
  - "Add to Cart" button
```

---

### Screen 9 — Cart Screen
```
Purpose:     Review order before checkout
API:         None — local state only
Shows:
  - Item list with quantity controls (+/-)
  - Subtotal, delivery charge, total
  - "Proceed to Checkout" button
```
**Important Notes:**
- Cart is stored in local memory/storage
- Items from only ONE restaurant at a time
- Delivery charge fetched from /api/delivery-zones

---

### Screen 10 — Checkout Screen
```
Purpose:     Delivery details + payment selection
APIs:
  - GET /api/delivery-zones (for pincode validation)
  - POST /api/orders (place order)
  - POST /api/payments/razorpay/create-order (if online)
Fields:
  - Delivery address (text)
  - Pincode (6 digits, validated against zones)
  - Live GPS location (required!)
  - Payment method: COD or Online
```
**Important:** GPS location is REQUIRED — user must allow location permission.

---

### Screen 11 — Order Summary / Confirmation
```
Purpose:     Order placed confirmation
Shows:
  - Order ID
  - Items summary
  - Total amount
  - Estimated time
  - "Track Order" button
```

---

### Screen 12 — Order History
```
Purpose:     All past and active orders
API:         GET /api/orders/user/:userId
Shows per order:
  - Order ID, date, status badge
  - Items list (collapsed)
  - Total amount
  - "Track" button (if active)
  - "Rate" button (if delivered)
```
**Real-time:** WebSocket `order:updated` updates status live.

---

### Screen 13 — Order Tracking (MOST IMPORTANT)
```
Purpose:     Live map tracking of delivery
APIs:
  - GET /api/orders/user/:userId (initial data)
  - WebSocket: listen "order:updated"
Shows:
  - Google Maps with customer + delivery markers
  - Route line between restaurant → customer
  - Partner name, phone
  - OTP (when delivery partner requests it)
  - Status timeline (placed → confirmed → preparing → delivered)
```

**WebSocket Events to Handle:**
| Event | Action |
|---|---|
| `status_changed` | Update status badge + timeline |
| `partner_assigned` | Show partner info, start showing map |
| `location_updated` | Smoothly move delivery marker on map |
| `otp_requested` | Show OTP prominently (large number) |
| `delivered` | Show "Delivered! 🎉" + rating prompt |

---

### Screen 14 — Profile Screen
```
Purpose:     User info + settings
API:         GET /api/auth/me, PATCH /api/users/:id
Shows:
  - Name, username, phone
  - Edit profile
  - Logout
```

---

### Screen 15 — Review Screen
```
Purpose:     Rate order after delivery
API:         POST /api/restaurants/:id/reviews
Fields:      rating (1-5 stars), comment text
Trigger:     After order status = "delivered"
```

---

---

## 🚴 DELIVERY PARTNER APP — COMPLETE FLOW

### Flow Diagram
```
Login (role: delivery)
    │
    ▼
Dashboard
    ├── Available Orders Tab
    │     └── [Accept Order] → PATCH /api/orders/:id/assign
    │
    └── My Orders Tab
          └── Active Order Card
                ├── [Out for Delivery] → PATCH /api/orders/:id/status
                ├── [GPS Emit] → Socket: delivery:location (every 5s)
                ├── [Request OTP] → POST /delivery-verification/request
                ├── [Collect COD] → PATCH /api/orders/:id/payment
                └── [Confirm with OTP] → POST /delivery-verification/confirm
                      └── Order = DELIVERED ✅
```

---

### Delivery Screen 1 — Login
```
API:      POST /api/auth/login
Payload:  { username, password, expectedRole: "delivery" }
Token:    Save to EncryptedSharedPreferences
```

---

### Delivery Screen 2 — Dashboard / Available Orders
```
API:      GET /api/orders
Filter:   deliveryPartnerId === null (unassigned orders)
Shows:
  - Customer name, address, items list
  - Total amount (COD / Online badge)
  - "Accept Order" button
WebSocket: Listen for "order_created" event → refresh list
```

---

### Delivery Screen 3 — My Active Order
```
API:      GET /api/orders/partner/:partnerId
Shows:
  - Current order details
  - Customer address + phone
  - Map (customer location)
  - Status buttons (based on current status)
  - Payment collection reminder (if COD)
```

**Status Update Buttons:**
| Current Status | Button to Show | API |
|---|---|---|
| `confirmed` | Mark "Out for Delivery" | PATCH /:id/status |
| `out_for_delivery` | Request OTP | POST /:id/delivery-verification/request |
| OTP requested | Enter OTP to confirm | POST /:id/delivery-verification/confirm |

---

### Delivery Screen 4 — OTP Confirmation Flow
```
1. Tap "Request OTP"
   → POST /api/orders/:id/delivery-verification/request
   → Customer receives OTP via WebSocket (customer app shows it)

2. Customer tells OTP to delivery partner
   → Delivery partner enters OTP

3. Tap "Confirm Delivery"
   → POST /api/orders/:id/delivery-verification/confirm
   → { code: "123456" }
   → Order status → "delivered"

4. If COD → First collect payment
   → PATCH /api/orders/:id/payment { status: "paid" }
   → THEN confirm delivery
```

---

### GPS Location Background Service
```
When:   Active delivery (status = out_for_delivery)
What:   Emit delivery:location every 5 seconds
Stop:   When order delivered or no active order

Socket emit:
{
  "orderId": "order-xxx",
  "location": { "lat": 28.61, "lng": 77.20, "updatedAt": "ISO8601" }
}
```

---

## 🔐 AUTH FLOW (Both Apps)

```
1. App start → Read token from EncryptedSharedPreferences
2. Token found → GET /api/auth/me
   ├── 200 OK → User logged in → Go to home
   └── 401 → Token expired → Show login screen
3. Login form → POST /api/auth/login
   ├── 200 OK → Save token → Go to home
   └── 401 → Show "Invalid credentials" error
4. Logout → Clear token → Go to login screen
```

---

## 💳 RAZORPAY PAYMENT FLOW

```
Customer taps "Pay Online"
    │
    ▼
POST /api/payments/razorpay/create-order
    │ ← { razorpay_order_id, amount, currency }
    ▼
Open Razorpay Checkout SDK
    │ ← User enters card/UPI/wallet
    ▼
Payment success callback
    │ ← { razorpay_payment_id, razorpay_order_id, razorpay_signature }
    ▼
POST /api/payments/razorpay/verify
    │ ← { ...above fields }
    ▼
200 OK → Order confirmed → POST /api/orders
```

---

## 📡 REAL-TIME FLOW (WebSocket)

```
Login success
    │
    ▼
Connect Socket: ws://server { auth: { token: "Bearer xxx" } }
    │
    ▼
Server auto-joins you to:
  - user:{userId}  → YOUR order updates
  - role:{role}    → delivery gets all order events
    │
    ▼
Customer: Listen "order:updated"
Delivery: Listen "order:updated" + Emit "delivery:location"
    │
    ▼
Logout / App background → Disconnect socket
```

---

## 🧭 NAVIGATION STRUCTURE

### Customer App
```
Bottom Tabs:
  [Home] [Restaurants] [Orders] [Profile]

Stack Navigation:
  Home → Restaurant List → Restaurant Detail → Dish Detail
  Home → Menu → Dish Detail
  Home → Search
  Orders → Order Detail → Order Tracking
  Profile → Edit Profile
  Auth → Login / Signup
  Cart (FAB) → Checkout → Order Summary
```

### Delivery App
```
Bottom Tabs:
  [Available Orders] [My Orders] [Profile]

Stack Navigation:
  Available Orders → Order Detail → Accept
  My Orders → Active Order → OTP Confirm
  Profile → Settings → Logout
```

---

*Hungrilla App Flow Guide — Android Reference v1.0 | July 2026*
