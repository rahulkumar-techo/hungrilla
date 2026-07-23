# 🍔 Hungrilla — Customer API Documentation (22 July Release)

> **Document Date:** 22 July 2026  
> **Target Platform:** Customer Mobile App (Android / iOS) & Web Frontend  
> **Base URLs:**
> - **Production (Hostinger):** `https://bnservice.online/api`
> - **Local Development:** `http://localhost:4000/api`

---

## 🔑 1. Authentication & Security

All protected endpoints require an `Authorization` header with a valid JWT token:
```http
Authorization: Bearer <jwt_access_token>
Content-Type: application/json
```

### 1.1 Customer Registration
- **Endpoint:** `POST /api/auth/register` (or `/api/auth/signup`)
- **Access:** Public

#### Request Body
```json
{
  "name": "Awesh Kumar",
  "username": "awesh005",
  "email": "awesh@example.com",
  "phone": "9876543210",
  "password": "password123",
  "role": "customer"
}
```

#### Response (201 Created)
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "USER-1721664000000",
    "name": "Awesh Kumar",
    "username": "awesh005",
    "email": "awesh@example.com",
    "phone": "9876543210",
    "role": "customer"
  }
}
```

---

### 1.2 Customer Login
- **Endpoint:** `POST /api/auth/login`
- **Access:** Public

#### Request Body
```json
{
  "username": "awesh005",
  "password": "password123"
}
```

#### Response (200 OK)
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "USER-1721664000000",
    "name": "Awesh Kumar",
    "username": "awesh005",
    "role": "customer"
  }
}
```

---

### 1.3 Get Current Logged-In User Profile
- **Endpoint:** `GET /api/auth/me`
- **Access:** Protected (`customer`)

#### Response (200 OK)
```json
{
  "user": {
    "id": "USER-1721664000000",
    "name": "Awesh Kumar",
    "username": "awesh005",
    "email": "awesh@example.com",
    "phone": "9876543210",
    "role": "customer"
  }
}
```

---

### 1.4 Request OTP (Mobile Verification)
- **Endpoint:** `POST /api/auth/otp/request`
- **Access:** Public

#### Request Body
```json
{
  "phone": "9876543210",
  "purpose": "login"
}
```

#### Response (200 OK)
```json
{
  "success": true,
  "otpId": "otp_98765",
  "message": "OTP sent successfully to 9876543210."
}
```

---

### 1.5 Verify OTP
- **Endpoint:** `POST /api/auth/otp/verify`
- **Access:** Public

#### Request Body
```json
{
  "otpId": "otp_98765",
  "code": "123456"
}
```

#### Response (200 OK)
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "USER-1721664000000",
    "name": "Awesh Kumar",
    "phone": "9876543210",
    "role": "customer"
  }
}
```

---

## 🍕 2. Menu & Categories APIs

### 2.1 Get All Categories
- **Endpoint:** `GET /api/categories`
- **Access:** Public

#### Response (200 OK)
```json
{
  "categories": [
    {
      "name": "Pizza",
      "image": "https://png.pngtree.com/thumb_back/fh260/background/20240720/pngtree-taking-slice-picture-of-prepared-delicious-pizza-with-sausage-rings-and-image_15902897.jpg",
      "emoji": "🍕",
      "count": "3 items"
    },
    {
      "name": "Burger",
      "image": "https://images3.alphacoders.com/131/1313839.jpg",
      "emoji": "🍔",
      "count": "3 items"
    },
    {
      "name": "Rolls",
      "image": "https://t3.ftcdn.net/jpg/15/86/80/16/360_F_1586801641_vdjFbf71WMHA29nEVWYE492Eadrt0Xka.jpg",
      "emoji": "🌯",
      "count": "2 items"
    },
    {
      "name": "Beverages",
      "image": "https://images.unsplash.com/photo-1554866585-cd94860890b7?q=80&w=400&h=400&auto=format&fit=crop",
      "emoji": "🥤",
      "count": "2 items"
    },
    {
      "name": "Desserts",
      "image": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?q=80&w=400&h=400&auto=format&fit=crop",
      "emoji": "🍰",
      "count": "2 items"
    },
    {
      "name": "Combos",
      "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=400&h=400&auto=format&fit=crop",
      "emoji": "🎁",
      "count": "3 items"
    }
  ]
}
```

---

### 2.2 Get Approved Menu Items
- **Endpoint:** `GET /api/menu`
- **Access:** Public

#### Response (200 OK)
```json
{
  "items": [
    {
      "id": 1,
      "name": "Margherita Pizza",
      "description": "Classic cheese and tomato sauce pizza with fresh basil",
      "price": 299,
      "category": "Pizza",
      "rating": 4.5,
      "image": "https://png.pngtree.com/thumb_back/fh260/background/20240720/pngtree-taking-slice-picture-of-prepared-delicious-pizza-with-sausage-rings-and-image_15902897.jpg",
      "vegOrNonVeg": "Veg",
      "isAvailable": true,
      "approvalStatus": "approved"
    },
    {
      "id": 2,
      "name": "Pepperoni Pizza",
      "description": "Loaded with spicy pepperoni slices and mozzarella",
      "price": 399,
      "category": "Pizza",
      "rating": 4.7,
      "image": "https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=200&h=200&auto=format&fit=crop",
      "vegOrNonVeg": "NonVeg",
      "isAvailable": true,
      "approvalStatus": "approved"
    },
    {
      "id": 4,
      "name": "Veggie Burger",
      "description": "Crispy veggie patty with lettuce, tomatoes, and mayo",
      "price": 199,
      "category": "Burger",
      "rating": 4.1,
      "image": "https://images3.alphacoders.com/131/1313839.jpg",
      "vegOrNonVeg": "Veg",
      "isAvailable": true,
      "approvalStatus": "approved"
    },
    {
      "id": 5,
      "name": "Chicken Burger",
      "description": "Juicy grilled chicken patty with cheese and special sauce",
      "price": 249,
      "category": "Burger",
      "rating": 4.6,
      "image": "https://images3.alphacoders.com/131/1313839.jpg",
      "vegOrNonVeg": "NonVeg",
      "isAvailable": true,
      "approvalStatus": "approved"
    },
    {
      "id": 7,
      "name": "Paneer Roll",
      "description": "Spicy marinated paneer wrapped in flaky paratha",
      "price": 149,
      "category": "Rolls",
      "rating": 4.2,
      "image": "https://t3.ftcdn.net/jpg/15/86/80/16/360_F_1586801641_vdjFbf71WMHA29nEVWYE492Eadrt0Xka.jpg",
      "vegOrNonVeg": "Veg",
      "isAvailable": true,
      "approvalStatus": "approved"
    },
    {
      "id": 8,
      "name": "Chicken Roll",
      "description": "Tender chicken tikka wrapped in flaky paratha",
      "price": 179,
      "category": "Rolls",
      "rating": 4.5,
      "image": "https://t3.ftcdn.net/jpg/15/86/80/16/360_F_1586801641_vdjFbf71WMHA29nEVWYE492Eadrt0Xka.jpg",
      "vegOrNonVeg": "NonVeg",
      "isAvailable": true,
      "approvalStatus": "approved"
    }
  ]
}
```

---

### 2.3 Get Specific Menu Item by ID
- **Endpoint:** `GET /api/menu/:id`
- **Access:** Public

#### Example Request: `GET /api/menu/1`

#### Response (200 OK)
```json
{
  "item": {
    "id": 1,
    "name": "Margherita Pizza",
    "description": "Classic cheese and tomato sauce pizza with fresh basil",
    "price": 299,
    "category": "Pizza",
    "rating": 4.5,
    "image": "https://png.pngtree.com/thumb_back/fh260/background/20240720/pngtree-taking-slice-picture-of-prepared-delicious-pizza-with-sausage-rings-and-image_15902897.jpg",
    "vegOrNonVeg": "Veg",
    "isAvailable": true
  }
}
```

---

### 2.4 Get Menu Items for Specific Restaurant / Branch
- **Endpoint:** `GET /api/menu/branch/:branchId`
- **Access:** Public

#### Example Request: `GET /api/menu/branch/rest-12345`

#### Response (200 OK)
```json
{
  "items": [
    {
      "id": 1,
      "name": "Margherita Pizza",
      "price": 299,
      "category": "Pizza",
      "restaurantId": "rest-12345"
    }
  ]
}
```

---

## 🏪 3. Restaurant Discovery APIs

### 3.1 Get All Active Restaurants
- **Endpoint:** `GET /api/restaurants`
- **Access:** Public
- **Query Params (Optional):** `?cityId=1&isOpen=true`

#### Response (200 OK)
```json
{
  "restaurants": [
    {
      "id": "rest-101",
      "name": "Ranchi Restro & Cafe",
      "cuisine": "North Indian, Fast Food",
      "rating": 4.6,
      "deliveryTimeMinutes": 25,
      "costForTwo": 400,
      "address": "Main Road, Ranchi",
      "city": "Ranchi",
      "isOpen": true,
      "bannerImage": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&fit=crop"
    }
  ]
}
```

---

### 3.2 Get Restaurant Details & Menu
- **Endpoint:** `GET /api/restaurants/:id`
- **Access:** Public

#### Response (200 OK)
```json
{
  "restaurant": {
    "id": "rest-101",
    "name": "Ranchi Restro & Cafe",
    "cuisine": "North Indian, Fast Food",
    "rating": 4.6,
    "address": "Main Road, Ranchi",
    "phone": "9876543210",
    "isOpen": true
  }
}
```

---

## 📍 4. Addresses & Location APIs

### 4.1 Get Customer Saved Addresses
- **Endpoint:** `GET /api/users/:userId/addresses`
- **Access:** Protected (`customer`)

#### Response (200 OK)
```json
{
  "addresses": [
    {
      "id": "addr_001",
      "label": "Home",
      "addressLine": "Flat 402, Green Park Apartments, Main Road",
      "city": "Ranchi",
      "pinCode": "834001",
      "lat": 23.3441,
      "lng": 85.3096,
      "isDefault": true
    }
  ]
}
```

---

### 4.2 Add New Address
- **Endpoint:** `POST /api/users/:userId/addresses`
- **Access:** Protected (`customer`)

#### Request Body
```json
{
  "label": "Work",
  "addressLine": "IT Park, Lalpur",
  "city": "Ranchi",
  "pinCode": "834001",
  "lat": 23.3550,
  "lng": 85.3200,
  "isDefault": false
}
```

#### Response (201 Created)
```json
{
  "address": {
    "id": "addr_002",
    "label": "Work",
    "addressLine": "IT Park, Lalpur",
    "city": "Ranchi",
    "pinCode": "834001",
    "lat": 23.3550,
    "lng": 85.3200
  }
}
```

---

### 4.3 Delete Address
- **Endpoint:** `DELETE /api/users/:userId/addresses/:addressId`
- **Access:** Protected (`customer`)

#### Response (200 OK)
```json
{ "success": true }
```

---

### 4.4 Update Customer Live GPS Location
- **Endpoint:** `PATCH /api/users/:userId/location`
- **Access:** Protected (`customer`)

#### Request Body
```json
{
  "lat": 23.3441,
  "lng": 85.3096
}
```

#### Response (200 OK)
```json
{
  "success": true,
  "currentLocation": {
    "lat": 23.3441,
    "lng": 85.3096,
    "updatedAt": "2026-07-22T18:00:00.000Z"
  }
}
```

---

## 🏷️ 5. Offers & Coupons APIs

### 5.1 Get Active Offers
- **Endpoint:** `GET /api/offers/active`
- **Access:** Public

#### Response (200 OK)
```json
{
  "offers": [
    {
      "id": "off-01",
      "code": "WELCOME50",
      "description": "50% OFF up to ₹100 on your first order",
      "discountPercent": 50,
      "maxDiscount": 100,
      "minOrderAmount": 199
    }
  ]
}
```

---

### 5.2 Validate Coupon Code
- **Endpoint:** `POST /api/coupons/validate`
- **Access:** Protected (`customer`)

#### Request Body
```json
{
  "code": "WELCOME50",
  "cartTotal": 350
}
```

#### Response (200 OK)
```json
{
  "valid": true,
  "discountAmount": 100,
  "finalTotal": 250,
  "message": "Coupon WELCOME50 applied successfully!"
}
```

---

## 🛍️ 6. Order Placement & Checkout APIs

### 6.1 Create Order (Checkout)
- **Endpoint:** `POST /api/orders`
- **Access:** Protected (`customer`)

#### Request Body
```json
{
  "userId": "USER-1721664000000",
  "customerName": "Awesh Kumar",
  "customerPhone": "9876543210",
  "customerLocation": {
    "lat": 23.3441,
    "lng": 85.3096
  },
  "restaurantId": "rest-101",
  "items": [
    {
      "id": 1,
      "name": "Margherita Pizza",
      "quantity": 1,
      "price": 299
    },
    {
      "id": 7,
      "name": "Paneer Roll",
      "quantity": 2,
      "price": 149
    }
  ],
  "subtotal": 597,
  "deliveryCharge": 40,
  "totalAmount": 637,
  "deliveryAddress": "Flat 402, Green Park Apartments, Main Road, Ranchi",
  "pinCode": "834001",
  "paymentMethod": "cod"
}
```

#### Response (201 Created)
```json
{
  "order": {
    "id": "ORD-1721664500",
    "userId": "USER-1721664000000",
    "customerName": "Awesh Kumar",
    "customerPhone": "9876543210",
    "customerLocation": {
      "lat": 23.3441,
      "lng": 85.3096
    },
    "items": [
      { "id": 1, "name": "Margherita Pizza", "quantity": 1, "price": 299 },
      { "id": 7, "name": "Paneer Roll", "quantity": 2, "price": 149 }
    ],
    "subtotal": 597,
    "deliveryCharge": 40,
    "totalAmount": 637,
    "deliveryAddress": "Flat 402, Green Park Apartments, Main Road, Ranchi",
    "pinCode": "834001",
    "paymentMethod": "cod",
    "paymentStatus": "cod_pending",
    "orderStatus": "pending",
    "createdAt": "2026-07-22T18:05:00.000Z"
  }
}
```

---

### 6.2 Get Customer Orders History
- **Endpoint:** `GET /api/orders/user/:userId`
- **Access:** Protected (`customer`)

#### Response (200 OK)
```json
{
  "orders": [
    {
      "id": "ORD-1721664500",
      "customerName": "Awesh Kumar",
      "totalAmount": 637,
      "orderStatus": "out_for_delivery",
      "paymentStatus": "cod_pending",
      "deliveryPartnerName": "Rahul Singh",
      "deliveryVerificationCode": "482910",
      "createdAt": "2026-07-22T18:05:00.000Z"
    }
  ]
}
```

---

### 6.3 Get Live Delivery Tracking & Directions Route
- **Endpoint:** `GET /api/orders/:orderId/tracking-route`
- **Access:** Protected (`customer`)

#### Response (200 OK)
```json
{
  "route": {
    "distanceText": "2.1 km",
    "durationText": "8 min",
    "durationInTrafficText": "8-14 min",
    "trafficDelayText": "Moderate",
    "polyline": "a~_~F|~soU...",
    "steps": [
      {
        "index": 1,
        "instruction": "Head north on Main Road towards Overbridge",
        "distanceText": "1.2 km",
        "durationText": "4 min"
      },
      {
        "index": 2,
        "instruction": "Turn left into Green Park Apartments",
        "distanceText": "0.9 km",
        "durationText": "4 min"
      }
    ]
  }
}
```

---

## 💳 7. Online Payment APIs (Razorpay)

### 7.1 Create Razorpay Payment Order
- **Endpoint:** `POST /api/payments/razorpay/create-order`
- **Access:** Protected (`customer`)

#### Request Body
```json
{
  "amount": 637,
  "currency": "INR",
  "receipt": "receipt_ORD_1721664500"
}
```

#### Response (200 OK)
```json
{
  "id": "order_Px91Kz00112233",
  "entity": "order",
  "amount": 63700,
  "amount_paid": 0,
  "amount_due": 63700,
  "currency": "INR",
  "receipt": "receipt_ORD_1721664500",
  "status": "created"
}
```

---

### 7.2 Verify Razorpay Payment Signature
- **Endpoint:** `POST /api/payments/razorpay/verify`
- **Access:** Protected (`customer`)

#### Request Body
```json
{
  "razorpay_order_id": "order_Px91Kz00112233",
  "razorpay_payment_id": "pay_Px92ABC998877",
  "razorpay_signature": "45d9f000...",
  "orderId": "ORD-1721664500"
}
```

#### Response (200 OK)
```json
{
  "success": true,
  "message": "Payment verified successfully.",
  "paymentStatus": "paid"
}
```

---

## 📄 8. CMS & Support APIs

### 8.1 Get FAQs
- **Endpoint:** `GET /api/cms/faqs`
- **Access:** Public

#### Response (200 OK)
```json
{
  "faqs": [
    {
      "id": 1,
      "question": "How do I track my delivery?",
      "answer": "You can track your order in real-time under the Active Orders section."
    }
  ]
}
```

---

### 8.2 Get Blogs / News
- **Endpoint:** `GET /api/cms/blogs`
- **Access:** Public

---

### 8.3 Send Contact Support Message
- **Endpoint:** `POST /api/cms/contact`
- **Access:** Public

#### Request Body
```json
{
  "name": "Awesh Kumar",
  "email": "awesh@example.com",
  "phone": "9876543210",
  "subject": "Order Query",
  "message": "Need help with order #ORD-1721664500"
}
```

#### Response (201 Created)
```json
{
  "success": true,
  "message": "Your message has been submitted to support."
}
```

---

## 💡 Quick Integration Notes for Android Developer:

1. **Headers:** Set `Authorization: Bearer <token>` for all endpoints under `/api/users/`, `/api/orders/`, `/api/payments/`, `/api/coupons/`.
2. **Real-time Updates (Socket.IO):**
   - Connect to `wss://bnservice.online` (or `http://localhost:4000`)
   - Send Auth token in socket handshake query `{ token: '<jwt>' }`
   - Listen for event `'order:updated'` to get instant order status changes & live rider GPS coordinates!
