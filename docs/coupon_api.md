# 🎟️ Hungrilla — Coupon API Documentation
> **Android Developer ke liye** — Sabhi coupon APIs ka complete reference

**Base URL:** `https://your-domain.com/api`  
**Content-Type:** `application/json`  
**Auth:** Bearer Token (JWT) — Login response mein milta hai

---

## 📋 Table of Contents

| # | Endpoint | Method | Auth | Use Case |
|---|----------|--------|------|----------|
| 1 | `/api/coupons/available` | GET | ❌ Public | Cart mein available coupons dikhana |
| 2 | `/api/coupons/apply` | POST | ❌ Public | Coupon code validate karna & discount calculate karna |
| 3 | `/api/coupons` | GET | ✅ Admin/Vendor | Saare coupons list karna (management) |
| 4 | `/api/coupons` | POST | ✅ Admin/Vendor | Naya coupon banana |
| 5 | `/api/coupons/:id/approve` | PATCH | ✅ Admin only | Vendor coupon approve karna |
| 6 | `/api/coupons/:id/reject` | PATCH | ✅ Admin only | Vendor coupon reject karna |
| 7 | `/api/coupons/:id/toggle` | PATCH | ✅ Admin/Vendor | Coupon enable/disable karna |
| 8 | `/api/coupons/:id` | DELETE | ✅ Admin/Vendor | Coupon delete karna |

---

## 1️⃣ GET `/api/coupons/available`
### 🔓 Auth: Public (no token needed)
Customer ke cart mein apply ho sakne wale active coupons dikhata hai.

### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `restaurantId` | string | ❌ No | Specific restaurant ke coupons filter karne ke liye |
| `subtotal` | number | ❌ No | Cart subtotal — eligible coupons aur estimated discount calculate karne ke liye |

### Example Request
```
GET /api/coupons/available?restaurantId=rest-abc123&subtotal=350
```

### ✅ Success Response `200`
```json
{
  "success": true,
  "coupons": [
    {
      "id": "cpn-a1b2c3d4",
      "code": "SAVE50",
      "title": "Flat ₹50 Off",
      "description": "Get flat ₹50 off on orders above ₹299",
      "restaurantId": "rest-abc123",
      "restaurantName": "Burger King",
      "offerId": null,
      "discountType": "flat",
      "discountValue": 50,
      "minOrderAmount": 299,
      "maxDiscount": null,
      "validFrom": "2026-01-01T00:00:00.000Z",
      "validTo": "2026-12-31T23:59:59.000Z",
      "usageLimit": 500,
      "perUserLimit": 1,
      "usedCount": 142,
      "isActive": true,
      "approvalStatus": "approved",
      "createdByRole": "admin",
      "isEligible": true,
      "estimatedDiscount": 50,
      "unmetReason": null
    },
    {
      "id": "cpn-x7y8z9",
      "code": "FIRST20",
      "title": "20% Off",
      "discountType": "percentage",
      "discountValue": 20,
      "minOrderAmount": 500,
      "maxDiscount": 150,
      "isEligible": false,
      "estimatedDiscount": 0,
      "unmetReason": "Add ₹150 more to unlock this coupon"
    }
  ]
}
```

### Discount Types
| `discountType` | Matlab |
|----------------|--------|
| `flat` | Fixed amount off (e.g., ₹50 off) |
| `percentage` | Percentage off, with optional `maxDiscount` cap |
| `free_delivery` | Delivery charge maaf |

---

## 2️⃣ POST `/api/coupons/apply`
### 🔓 Auth: Public (no token needed)
Coupon code validate karta hai aur exact discount calculate karta hai.  
> ⚠️ Yeh sirf validate karta hai — `used_count` tabhi increment hoga jab order place ho.

### Request Body
```json
{
  "code": "SAVE50",
  "restaurantId": "rest-abc123",
  "subtotal": 350,
  "deliveryCharge": 40
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `code` | string | ✅ Yes | Coupon code (case-insensitive) |
| `subtotal` | number | ✅ Yes | Cart items total (delivery charge ke bina) |
| `restaurantId` | string | ❌ No | Restaurant ID — restaurant-specific coupons validate karne ke liye |
| `deliveryCharge` | number | ❌ No | `free_delivery` type ke liye zaroori |

### ✅ Success Response `200`
```json
{
  "success": true,
  "valid": true,
  "coupon": {
    "id": "cpn-a1b2c3d4",
    "code": "SAVE50",
    "title": "Flat ₹50 Off",
    "discountType": "flat",
    "discountValue": 50,
    "minOrderAmount": 299,
    "maxDiscount": null,
    "isActive": true,
    "approvalStatus": "approved"
  },
  "discountAmount": 50,
  "finalTotal": 340,
  "message": "Coupon \"SAVE50\" applied successfully! You saved ₹50."
}
```

### ❌ Error Responses
| HTTP Status | Condition | Message |
|-------------|-----------|---------|
| `404` | Code exist hi nahi karta | `"Coupon \"XYZ\" is invalid."` |
| `400` | Approved nahi hai | `"This coupon is not active or awaiting approval."` |
| `400` | Disabled hai | `"This coupon has been disabled."` |
| `400` | Dusre restaurant ka | `"This coupon is only valid for orders from Burger King."` |
| `400` | Start date nahi aayi | `"This coupon offer has not started yet."` |
| `400` | Expire ho gaya | `"This coupon has expired."` |
| `400` | Usage limit khatam | `"This coupon usage limit has been reached."` |
| `400` | Min order nahi hua | `"Minimum order amount of ₹299 required (Current: ₹150)."` |

---

## 3️⃣ GET `/api/coupons`
### 🔒 Auth: Required — Admin or Vendor
Saare coupons ki management list. Admin ko sab dikhta hai, Vendor ko sirf apne restaurant ke.

### Headers
```
Authorization: Bearer <jwt_token>
```

### Query Parameters
| Parameter | Type | Options | Description |
|-----------|------|---------|-------------|
| `restaurantId` | string | — | Filter by restaurant (admin ke liye) |
| `status` | string | `pending`, `approved`, `rejected`, `all` | Approval status filter |
| `discountType` | string | `flat`, `percentage`, `free_delivery`, `all` | Type filter |

### Example Request
```
GET /api/coupons?status=pending
Authorization: Bearer eyJhbGci...
```

### ✅ Success Response `200`
```json
{
  "coupons": [
    {
      "id": "cpn-a1b2c3d4",
      "code": "WELCOME100",
      "title": "Welcome ₹100 Off",
      "description": "New customer special offer",
      "restaurantId": null,
      "restaurantName": null,
      "discountType": "flat",
      "discountValue": 100,
      "minOrderAmount": 299,
      "maxDiscount": null,
      "validFrom": null,
      "validTo": null,
      "usageLimit": 1000,
      "perUserLimit": 1,
      "usedCount": 45,
      "isActive": true,
      "approvalStatus": "approved",
      "createdByRole": "admin",
      "createdById": "admin-1",
      "rejectionReason": null,
      "createdAt": "2026-08-01T10:30:00.000Z",
      "updatedAt": "2026-08-01T10:30:00.000Z"
    }
  ]
}
```

---

## 4️⃣ POST `/api/coupons`
### 🔒 Auth: Required — Admin or Vendor
Naya coupon create karta hai.

> - **Admin** coupon → immediately `approved` aur `active`  
> - **Vendor** coupon → `pending` state mein jaata hai, admin approval ka wait karta hai

### Request Body
```json
{
  "code": "SUMMER30",
  "title": "Summer Special 30% Off",
  "description": "Iss garmi mein paao 30% discount",
  "restaurantId": "rest-abc123",
  "discountType": "percentage",
  "discountValue": 30,
  "minOrderAmount": 299,
  "maxDiscount": 200,
  "validFrom": "2026-06-01T00:00:00.000Z",
  "validTo": "2026-08-31T23:59:59.000Z",
  "usageLimit": 500,
  "perUserLimit": 1
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `code` | string | ✅ Yes | Unique coupon code (auto UPPERCASE hoga) |
| `discountType` | string | ✅ Yes | `flat`, `percentage`, ya `free_delivery` |
| `discountValue` | number | ✅ Yes | Amount ya percentage |
| `title` | string | ❌ No | Display naam (auto-generate hoga agar missing) |
| `description` | string | ❌ No | Coupon description |
| `restaurantId` | string | ❌ No | `null` = platform-wide coupon |
| `minOrderAmount` | number | ❌ No | Minimum cart value (default: 0) |
| `maxDiscount` | number | ❌ No | Max discount cap (percentage type ke liye useful) |
| `validFrom` | ISO string | ❌ No | Start date/time |
| `validTo` | ISO string | ❌ No | Expiry date/time |
| `usageLimit` | number | ❌ No | Total kitni baar use ho sakta hai |
| `perUserLimit` | number | ❌ No | Ek user kitni baar use kar sakta hai (default: 1) |

### ✅ Success Response `201`
```json
{
  "success": true,
  "coupon": { },
  "message": "Coupon created and published successfully!"
}
```

### ❌ Duplicate Code Error `409`
```json
{
  "message": "Coupon code \"SUMMER30\" already exists."
}
```

---

## 5️⃣ PATCH `/api/coupons/:id/approve`
### 🔒 Auth: Admin only
Vendor ke `pending` coupon ko approve karta hai — automatically active ho jaata hai.

### Example Request
```
PATCH /api/coupons/cpn-a1b2c3d4/approve
Authorization: Bearer <admin_jwt_token>
```

### ✅ Success Response `200`
```json
{
  "success": true,
  "coupon": { },
  "message": "Coupon \"SUMMER30\" approved and activated!"
}
```

---

## 6️⃣ PATCH `/api/coupons/:id/reject`
### 🔒 Auth: Admin only
Vendor ka pending coupon reject karta hai with reason.

### Request Body
```json
{
  "reason": "Discount bahut zyada hai, max 20% allowed hai."
}
```

### ✅ Success Response `200`
```json
{
  "success": true,
  "coupon": {
    "approvalStatus": "rejected",
    "rejectionReason": "Discount bahut zyada hai, max 20% allowed hai.",
    "isActive": false
  },
  "message": "Coupon \"SUMMER30\" rejected."
}
```

---

## 7️⃣ PATCH `/api/coupons/:id/toggle`
### 🔒 Auth: Admin or Vendor
Approved coupon ko enable ya disable karta hai.

> ⚠️ Sirf `approved` coupons hi toggle ho sakte hain.

### Example Request
```
PATCH /api/coupons/cpn-a1b2c3d4/toggle
Authorization: Bearer <jwt_token>
```

### ✅ Success Response `200`
```json
{
  "coupon": {
    "id": "cpn-a1b2c3d4",
    "isActive": false,
    "updatedAt": "2026-09-03T15:00:00.000Z"
  }
}
```

---

## 8️⃣ DELETE `/api/coupons/:id`
### 🔒 Auth: Admin or Vendor
Coupon permanently delete karta hai.

### Example Request
```
DELETE /api/coupons/cpn-a1b2c3d4
Authorization: Bearer <admin_jwt_token>
```

### ✅ Success Response `200`
```json
{
  "success": true,
  "message": "Coupon deleted."
}
```

---

## 📦 Complete Coupon Object Reference

```json
{
  "id": "cpn-a1b2c3d4",
  "code": "SAVE50",
  "title": "Flat ₹50 Off",
  "description": "Get ₹50 off on orders above ₹299",
  "restaurantId": "rest-abc123",
  "restaurantName": "Burger King",
  "offerId": null,
  "discountType": "flat",
  "discountValue": 50,
  "minOrderAmount": 299,
  "maxDiscount": null,
  "validFrom": "2026-01-01T00:00:00.000Z",
  "validTo": "2026-12-31T23:59:59.000Z",
  "usageLimit": 500,
  "perUserLimit": 1,
  "usedCount": 142,
  "isActive": true,
  "approvalStatus": "approved",
  "createdByRole": "admin",
  "createdById": "admin-1",
  "rejectionReason": null,
  "createdAt": "2026-08-01T10:30:00.000Z",
  "updatedAt": "2026-08-01T10:30:00.000Z"
}
```

| Field | Type | Values | Description |
|-------|------|--------|-------------|
| `id` | string | — | Unique coupon ID |
| `code` | string | — | Coupon code (always UPPERCASE) |
| `discountType` | string | `flat`, `percentage`, `free_delivery` | Discount ka type |
| `discountValue` | number | — | Amount (₹) ya percentage (%) |
| `minOrderAmount` | number | — | Minimum cart value required |
| `maxDiscount` | number/null | — | Max discount cap (percentage ke liye) |
| `usageLimit` | number/null | — | Max total uses, `null` = unlimited |
| `perUserLimit` | number | — | Per user max uses |
| `usedCount` | number | — | Abhi tak kitni baar use hua |
| `isActive` | boolean | — | Abhi enable/disable hai |
| `approvalStatus` | string | `pending`, `approved`, `rejected` | Approval state |
| `createdByRole` | string | `admin`, `vendor` | Kisne banaya |

---

## 🔄 Customer App Flow

```
1. User cart open kare
   └─► GET /api/coupons/available?restaurantId=XXX&subtotal=350
       (eligible coupons show karo, ineligible greyed out with unmetReason)

2. User coupon select kare ya code type kare
   └─► POST /api/coupons/apply
       Body: { code, subtotal, restaurantId, deliveryCharge }
       Response: { discountAmount, finalTotal, message }

3. Order place karo — coupon code body mein bhejo
   └─► POST /api/orders
       Body: { ..., couponCode: "SAVE50", discountAmount: 50 }
       (Backend automatically used_count ++ karega)
```

---

## 🔄 Admin/Vendor App Flow

```
Admin Coupon Create:
  POST /api/coupons  →  status: "approved", isActive: true (live immediately)

Vendor Coupon Create:
  POST /api/coupons  →  status: "pending", isActive: false
  Admin Review:
    PATCH /api/coupons/:id/approve  →  Live ho jaata hai
    PATCH /api/coupons/:id/reject   →  rejectionReason vendor ko dikhao

Enable/Disable:
  PATCH /api/coupons/:id/toggle  →  isActive flip hota hai
```

---

## 📱 Android Retrofit Interface

```kotlin
interface CouponApi {

    // 1. Customer: Available coupons for cart
    @GET("coupons/available")
    suspend fun getAvailableCoupons(
        @Query("restaurantId") restaurantId: String,
        @Query("subtotal") subtotal: Double
    ): Response<AvailableCouponsResponse>

    // 2. Customer: Apply/validate coupon code
    @POST("coupons/apply")
    suspend fun applyCoupon(
        @Body request: ApplyCouponRequest
    ): Response<ApplyCouponResponse>

    // 3. Admin/Vendor: List all coupons
    @GET("coupons")
    suspend fun listCoupons(
        @Header("Authorization") token: String,
        @Query("status") status: String? = null,
        @Query("restaurantId") restaurantId: String? = null
    ): Response<CouponsListResponse>

    // 4. Admin/Vendor: Create coupon
    @POST("coupons")
    suspend fun createCoupon(
        @Header("Authorization") token: String,
        @Body request: CreateCouponRequest
    ): Response<CouponResponse>

    // 5. Admin: Approve vendor coupon
    @PATCH("coupons/{id}/approve")
    suspend fun approveCoupon(
        @Header("Authorization") token: String,
        @Path("id") couponId: String
    ): Response<CouponResponse>

    // 6. Admin: Reject vendor coupon
    @PATCH("coupons/{id}/reject")
    suspend fun rejectCoupon(
        @Header("Authorization") token: String,
        @Path("id") couponId: String,
        @Body request: RejectCouponRequest
    ): Response<CouponResponse>

    // 7. Toggle enable/disable
    @PATCH("coupons/{id}/toggle")
    suspend fun toggleCoupon(
        @Header("Authorization") token: String,
        @Path("id") couponId: String
    ): Response<CouponResponse>

    // 8. Delete coupon
    @DELETE("coupons/{id}")
    suspend fun deleteCoupon(
        @Header("Authorization") token: String,
        @Path("id") couponId: String
    ): Response<SuccessResponse>
}

// ─── Data Classes ───────────────────────────────────────────────────────────

data class ApplyCouponRequest(
    val code: String,
    val restaurantId: String? = null,
    val subtotal: Double,
    val deliveryCharge: Double = 0.0
)

data class ApplyCouponResponse(
    val success: Boolean,
    val valid: Boolean,
    val coupon: Coupon?,
    val discountAmount: Double,
    val finalTotal: Double,
    val message: String
)

data class CreateCouponRequest(
    val code: String,
    val title: String? = null,
    val description: String? = null,
    val restaurantId: String? = null,
    val discountType: String,       // "flat" | "percentage" | "free_delivery"
    val discountValue: Double,
    val minOrderAmount: Double? = null,
    val maxDiscount: Double? = null,
    val validFrom: String? = null,  // ISO 8601: "2026-06-01T00:00:00.000Z"
    val validTo: String? = null,
    val usageLimit: Int? = null,
    val perUserLimit: Int? = 1
)

data class RejectCouponRequest(
    val reason: String
)

data class Coupon(
    val id: String,
    val code: String,
    val title: String,
    val description: String?,
    val restaurantId: String?,
    val restaurantName: String?,
    val discountType: String,
    val discountValue: Double,
    val minOrderAmount: Double,
    val maxDiscount: Double?,
    val validFrom: String?,
    val validTo: String?,
    val usageLimit: Int?,
    val perUserLimit: Int,
    val usedCount: Int,
    val isActive: Boolean,
    val approvalStatus: String,     // "pending" | "approved" | "rejected"
    val createdByRole: String,
    val rejectionReason: String?,
    val createdAt: String,
    val updatedAt: String,
    // Only in /available response:
    val isEligible: Boolean? = null,
    val estimatedDiscount: Double? = null,
    val unmetReason: String? = null
)
```

---

> 📌 **Important Note:** Order place karte waqt `couponCode` aur `discountAmount` dono order body mein bhejein.  
> Backend automatically `used_count` increment karega jab order successfully place ho.
