# Hungrilla — Android Customer App API Guide

## Base URL
```
https://your-server.com/api
```

---

## 1. 🍕 Menu Items (Restaurant-specific)

**❌ Wrong:**
```
GET /api/menu
```
Ye global list deta hai jahan `restaurantId: null` — Android app ke liye use mat karo.

**✅ Correct:**
```
GET /api/menu/branch/:restaurantId
```

**Example:**
```
GET /api/menu/branch/rest-abc123
```

**Response:**
```json
{
  "items": [
    {
      "id": 1,
      "name": "Margherita Pizza",
      "price": 299,
      "category": "Pizza",
      "rating": 4.5,
      "vegOrNonVeg": "Veg",
      "stock": 99,
      "isAvailable": true,
      "restaurantId": null,   ← Global items restaurantId null rakhte hain (NORMAL HAI)
      "approvalStatus": "approved"
    }
  ]
}
```

> **Note:** `restaurantId: null` means item globally approved hai aur sab restaurants pe available hai. Bug nahi hai.

---

## 2. 🎨 Item Variants & Add-ons

**Endpoint:**
```
GET /api/menu/:itemId/variants
```

**Example:**
```
GET /api/menu/1/variants
```

**Response:**
```json
{
  "success": true,
  "data": {
    "menuItemId": 1,
    "name": "Margherita Pizza",
    "basePrice": 299,
    "variants": [
      { "id": "var-1-1", "name": "Regular (7\")", "price": 199 },
      { "id": "var-1-2", "name": "Medium (10\")", "price": 299 },
      { "id": "var-1-3", "name": "Large (12\")", "price": 449 }
    ],
    "addons": [
      { "id": "addon-extra-cheese", "name": "Extra Cheese", "price": 50, "isVeg": true },
      { "id": "addon-garlic-dip",   "name": "Cheesy Garlic Dip", "price": 25, "isVeg": true }
    ]
  }
}
```

---

## 3. 🏷️ Active Offers

**Endpoint (NO auth required):**
```
GET /api/offers/active?restaurantId=:restaurantId
```

**Example:**
```
GET /api/offers/active?restaurantId=rest-abc123
```

**Response:**
```json
{
  "success": true,
  "offers": [
    {
      "id": "offer-sample-01",
      "restaurantId": null,
      "title": "20% Off on First Order",
      "discountType": "percentage",
      "discountValue": 20,
      "minOrderAmount": 100,
      "maxDiscount": 100,
      "isActive": true
    }
  ]
}
```

> **Note:** `restaurantId: null` wale offers = platform-wide offers (sab pe apply honge)

---

## 4. 🎟️ Available Coupons (Cart screen pe)

**Endpoint (NO auth required):**
```
GET /api/coupons/available?restaurantId=:restaurantId&subtotal=:amount
```

**Example:**
```
GET /api/coupons/available?restaurantId=rest-abc123&subtotal=350
```

**Response:**
```json
{
  "success": true,
  "coupons": [
    {
      "id": "cpn-welcome01",
      "code": "WELCOME20",
      "title": "Welcome 20% Off",
      "discountType": "percentage",
      "discountValue": 20,
      "minOrderAmount": 100,
      "isEligible": true,
      "estimatedDiscount": 70,
      "unmetReason": null
    }
  ]
}
```

---

## 5. ✅ Apply/Validate Coupon Code

**Endpoint (NO auth required):**
```
POST /api/coupons/apply
```

**Body:**
```json
{
  "code": "WELCOME20",
  "restaurantId": "rest-abc123",
  "subtotal": 350,
  "deliveryCharge": 40
}
```

**Response:**
```json
{
  "success": true,
  "valid": true,
  "discountAmount": 70,
  "finalTotal": 320,
  "message": "Coupon \"WELCOME20\" applied! You saved ₹70."
}
```

---

## 6. ⭐ Submit Review (Customer)

**Requires:** Customer Auth Token (Bearer)

**Endpoint:**
```
POST /api/reviews
Authorization: Bearer <customer_token>
```

**Body:**
```json
{
  "orderId": "order-xyz",
  "rating": 4,
  "foodRating": 5,
  "deliveryRating": 3,
  "reviewType": "restaurant",
  "reviewText": "Khana bahut achha tha!"
}
```

**Conditions:**
- Order `delivered` status mein hona chahiye
- orderId customer ka apna order hona chahiye
- Ek order pe ek hi review (2nd baar same orderId = update hoga)

---

## 7. 🏪 Restaurant List

**Endpoint (NO auth):**
```
GET /api/restaurants
```

Ye sab restaurants aur unke IDs dega jo menu/offers calls mein use karne hain.

---

## Summary Table

| Feature | Endpoint | Auth |
|---|---|---|
| Restaurant list | `GET /api/restaurants` | ❌ No |
| Menu (by restaurant) | `GET /api/menu/branch/:restId` | ❌ No |
| Item variants+addons | `GET /api/menu/:itemId/variants` | ❌ No |
| Active offers | `GET /api/offers/active?restaurantId=X` | ❌ No |
| Available coupons | `GET /api/coupons/available?restaurantId=X&subtotal=Y` | ❌ No |
| Apply coupon | `POST /api/coupons/apply` | ❌ No |
| Submit review | `POST /api/reviews` | ✅ Customer token |
