# ⭐ Hungrilla — Reviews & Abuse Reporting API Documentation
> **Android Developer ke liye** — Restaurant Review, Food Review, Delivery Review & Report Abuse APIs ka complete reference

**Base URL:** `https://your-domain.com/api` (Local dev: `http://localhost:5000/api` ya `http://10.0.2.2:5000/api` for Android Emulator)  
**Content-Type:** `application/json`  
**Auth:** `Authorization: Bearer <jwt_token>` (Login ke response se milta hai)

---

## 📋 Table of Contents

| # | Endpoint | Method | Auth | Role | Use Case |
|---|----------|--------|------|------|----------|
| 1 | `/api/reviews` | **POST** | ✅ Required | Customer | Order deliver hone ke baad review/rating submit karna |
| 2 | `/api/restaurants/:id/reviews` | **GET** | ❌ Public | All | Restaurant details page par customer reviews dikhana |
| 3 | `/api/reviews?type=restaurant` | **GET** | ✅ Required | Admin/Staff | **Restaurant Reviews** list karna |
| 4 | `/api/reviews?type=food` | **GET** | ✅ Required | Admin/Staff | **Food Reviews** list karna |
| 5 | `/api/reviews?type=delivery` | **GET** | ✅ Required | Admin/Staff | **Delivery Reviews** list karna |
| 6 | `/api/reviews?reported=true` | **GET** | ✅ Required | Admin/Staff | **Report Abuse** wale flagged reviews dekhna |
| 7 | `/api/reviews/:id/report` | **PATCH** | ✅ Required | Customer/Admin | Kisi abusive / offensive review ko report karna |
| 8 | `/api/reviews/stats` | **GET** | ✅ Required | Admin | Review statistics (counts, avg rating, reported abuse count) |
| 9 | `/api/reviews/:id/visibility` | **PATCH** | ✅ Required | Admin | Review ko public se hide/unhide karna |
| 10 | `/api/reviews/:id/respond` | **PATCH** | ✅ Required | Admin | Review par reply / response dena |
| 11 | `/api/reviews/:id` | **DELETE** | ✅ Required | Admin | Abusive / spam review ko delete karna |

---

## 🌟 Review Types Overview

Sidebar ke 4 sections is tarah map hote hain:

1. 🏪 **Restaurant Review** (`reviewType = 'restaurant'`) — Restaurant ambience, packaging aur overall service ke baare mein.
2. 🍔 **Food Review** (`reviewType = 'food'`) — Khane ka taste, quality, portion size ke baare mein.
3. 🛵 **Delivery Review** (`reviewType = 'delivery'`) — Delivery boy ka behavior, speed aur delivery experience ke baare mein.
4. 🚩 **Report Abuse** (`isReported = true`) — User/admin dwara report kiye gaye inappropriate ya offensive reviews.

---

## 1️⃣ POST `/api/reviews` — Submit a Review
### 🔐 Auth: Customer Token Required
Customer jab apna delivered order open karta hai, to wahan se review submit karne ke liye yeh API call hogi. Ek hi request mein customer Restaurant, Food, aur Delivery rider teeno ko rate kar sakta hai.

### Headers
```http
Authorization: Bearer <customer_jwt_token>
Content-Type: application/json
```

### Request Body
```json
{
  "orderId": "ORD-1788182030964-731",
  "restaurantId": "rest-001",
  "rating": 5,
  "foodRating": 5,
  "deliveryRating": 4,
  "reviewType": "restaurant",
  "reviewText": "Khana bohot tasty tha aur delivery bhi time par hui!",
  "images": [
    "https://hungrilla.s3.amazonaws.com/reviews/img1.jpg"
  ]
}
```

### Fields Description
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `orderId` | String | ✅ Yes | Jis order ka review diya ja raha hai |
| `restaurantId` | String | ⚠️ Optional | Order se auto-fetch ho jata hai agar nahi bheja |
| `rating` | Number (1-5) | ✅ Yes | Overall Rating (1 se 5 ke beech) |
| `foodRating` | Number (1-5) | ❌ No | Khane ki rating (1 se 5) |
| `deliveryRating`| Number (1-5) | ❌ No | Delivery partner ki rating (1 se 5) |
| `reviewType` | String | ❌ No | `"restaurant"` \| `"food"` \| `"delivery"` (Default: `"restaurant"`) |
| `reviewText` | String | ❌ No | Customer ka feedback / comment |
| `images` | Array<String>| ❌ No | Review ke sath upload kiye gaye photos ke URLs |

### ✅ Success Response `201 Created`
```json
{
  "success": true,
  "review": {
    "id": "rev_b4a1c5d6e7f8",
    "userId": "usr_998811",
    "restaurantId": "rest-001",
    "orderId": "ORD-1788182030964-731",
    "deliveryPartnerId": "rider_5544",
    "rating": 5,
    "foodRating": 5,
    "deliveryRating": 4,
    "reviewType": "restaurant",
    "reviewText": "Khana bohot tasty tha aur delivery bhi time par hui!",
    "images": [
      "https://hungrilla.s3.amazonaws.com/reviews/img1.jpg"
    ],
    "isVisible": true,
    "isReported": false,
    "reportReason": null,
    "adminResponse": null,
    "createdAt": "2026-09-04T12:00:00.000Z",
    "updatedAt": "2026-09-04T12:00:00.000Z"
  }
}
```

### ❌ Error Responses
- `400 Bad Request`: `{"success": false, "message": "Valid overall rating between 1 and 5 is required."}`
- `403 Forbidden`: `{"success": false, "message": "This is not your order."}` ya `{"message": "Only customers can leave reviews."}`
- `404 Not Found`: `{"success": false, "message": "Order not found."}`

---

## 2️⃣ GET `/api/restaurants/:id/reviews` — Public Restaurant Reviews
### 🔓 Auth: Public (No token required)
Android customer app mein Restaurant Details screen par customer reviews aur ratings list karne ke liye.

### Request URL
```http
GET /api/restaurants/rest-001/reviews
```

### ✅ Success Response `200 OK`
```json
{
  "reviews": [
    {
      "id": "rev_b4a1c5d6e7f8",
      "userId": "usr_998811",
      "userName": "Aman Verma",
      "userImage": "https://example.com/avatar1.jpg",
      "restaurantId": "rest-001",
      "orderId": "ORD-1788182030964-731",
      "menuItemId": null,
      "deliveryPartnerId": "rider_5544",
      "rating": 5,
      "foodRating": 5,
      "deliveryRating": 4,
      "reviewType": "restaurant",
      "reviewText": "Amazing paneer butter masala!",
      "images": [],
      "isVisible": true,
      "isReported": false,
      "reportReason": null,
      "adminResponse": "Thank you Aman! Looking forward to serving you again.",
      "createdAt": "2026-09-04T11:45:00.000Z",
      "updatedAt": "2026-09-04T11:50:00.000Z"
    }
  ]
}
```

---

## 3️⃣ GET `/api/reviews` — Filter by Type & Abuse (Sidebar Sections)
### 🔐 Auth: Admin / Staff Token Required
Yeh main API hai jo sidebar ke charo sections ke data fetch karne ke liye use hoti hai:

### Query Parameters
| Parameter | Type | Example Values | Description |
|-----------|------|----------------|-------------|
| `type` | String | `restaurant`, `food`, `delivery`, `all` | Sidebar tabs ke according filter karega |
| `reported` | Boolean | `true` | **Report Abuse** section ke liye (`true` lagane par reported reviews aate hain) |
| `restaurantId` | String | `rest-001` | Specific restaurant ke reviews filter karne ke liye |
| `search` | String | `Rahul` / `ORD-731` | Customer name, rider name, order ID, ya review text search |

---

### 🔹 Tab 1: Restaurant Reviews
```http
GET /api/reviews?type=restaurant
```

### 🔹 Tab 2: Food Reviews
```http
GET /api/reviews?type=food
```

### 🔹 Tab 3: Delivery Reviews
```http
GET /api/reviews?type=delivery
```

### 🔹 Tab 4: Report Abuse (Flagged Inappropriate Reviews)
```http
GET /api/reviews?reported=true
```

---

### ✅ Success Response `200 OK` (Full Joins with Customer, Rider & Order details)
```json
{
  "success": true,
  "reviews": [
    {
      "id": "rev_b4a1c5d6e7f8",
      "customerName": "Rahul Kumar",
      "customerPhone": "+91 9876543210",
      "customerImage": "https://example.com/avatar.jpg",
      "restaurantId": "rest-001",
      "restaurantName": "Food Republic",
      "restaurantLogo": "https://example.com/logo.jpg",
      "orderId": "ORD-1788182030964-731",
      "orderTotal": 420.00,
      "orderSubtotal": 350.00,
      "orderDeliveryCharge": 40.00,
      "orderStatus": "delivered",
      "orderDate": "2026-09-01T15:30:00.000Z",
      "orderItems": [
        {
          "name": "Paneer Tikka Roll",
          "quantity": 2,
          "price": 175
        }
      ],
      "deliveryPartnerId": "dp_789",
      "deliveryPartnerName": "Amit Singh (Rider)",
      "deliveryPartnerPhone": "+91 9123456780",
      "rating": 4.5,
      "foodRating": 5,
      "deliveryRating": 4,
      "reviewType": "restaurant",
      "reviewText": "Great food and prompt delivery. Packing was spill-proof.",
      "images": [],
      "isVisible": true,
      "isReported": false,
      "reportReason": null,
      "adminResponse": null,
      "createdAt": "2026-09-01T16:15:00.000Z",
      "updatedAt": "2026-09-01T16:15:00.000Z"
    }
  ]
}
```

---

## 4️⃣ PATCH `/api/reviews/:id/report` — Report Abuse
### 🔐 Auth: Customer or Admin Token Required
Customer ya User kisi foul, abusive ya fake review ko report karne ke liye yeh endpoint call karega.

### Request URL
```http
PATCH /api/reviews/rev_b4a1c5d6e7f8/report
```

### Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Body
```json
{
  "reportReason": "Offensive language and abusive words used"
}
```

### ✅ Success Response `200 OK`
```json
{
  "success": true,
  "review": {
    "id": "rev_b4a1c5d6e7f8",
    "isReported": true,
    "reportReason": "Offensive language and abusive words used",
    "updatedAt": "2026-09-04T12:30:00.000Z"
  }
}
```

---

## 5️⃣ GET `/api/reviews/stats` — Overall Review Statistics
### 🔐 Auth: Admin Token Required
Dashboard ya top bar mein review metrics dikhane ke liye:

### Request URL
```http
GET /api/reviews/stats
```

### ✅ Success Response `200 OK`
```json
{
  "success": true,
  "stats": {
    "total": 128,
    "avgRating": 4.6,
    "reported": 3,
    "hidden": 1,
    "byType": {
      "restaurant": 72,
      "food": 36,
      "delivery": 20
    }
  }
}
```

---

## 6️⃣ PATCH `/api/reviews/:id/visibility` — Show/Hide Review
### 🔐 Auth: Admin Token Required
Review ko public list se hide ya wapas unhide karne ke liye:

### Request URL
```http
PATCH /api/reviews/rev_b4a1c5d6e7f8/visibility
```

### ✅ Success Response `200 OK`
```json
{
  "success": true,
  "review": {
    "id": "rev_b4a1c5d6e7f8",
    "isVisible": false,
    "updatedAt": "2026-09-04T12:35:00.000Z"
  }
}
```

---

## 7️⃣ PATCH `/api/reviews/:id/respond` — Admin / Vendor Response
### 🔐 Auth: Admin Token Required
Customer ke review par official reply/acknowledgement post karne ke liye:

### Request Body
```json
{
  "adminResponse": "Thank you for the wonderful feedback! Glad you enjoyed the food."
}
```

### ✅ Success Response `200 OK`
```json
{
  "success": true,
  "review": {
    "id": "rev_b4a1c5d6e7f8",
    "adminResponse": "Thank you for the wonderful feedback! Glad you enjoyed the food.",
    "updatedAt": "2026-09-04T12:40:00.000Z"
  }
}
```

---

## 8️⃣ DELETE `/api/reviews/:id` — Delete Review
### 🔐 Auth: Admin Token Required
Review ko database se permanently remove karne ke liye. Yeh restaurant ki average rating ko automatically recalculate kar deta hai.

### Request URL
```http
DELETE /api/reviews/rev_b4a1c5d6e7f8
```

### ✅ Success Response `200 OK`
```json
{
  "success": true,
  "message": "Review deleted."
}
```

---

## 📱 Android (Kotlin / Retrofit 2) Code Examples

Android Developer direct in classes aur Retrofit interface ko apne project mein use kar sakta hai:

### 1. Retrofit API Interface
```kotlin
package com.hungrilla.network

import retrofit2.Response
import retrofit2.http.*

interface ReviewApiService {

    // 1. Customer: Submit Review
    @POST("reviews")
    suspend fun submitReview(
        @Header("Authorization") token: String,
        @Body request: SubmitReviewRequest
    ): Response<ReviewSubmitResponse>

    // 2. Public: Get Restaurant Reviews
    @GET("restaurants/{restaurantId}/reviews")
    suspend fun getRestaurantReviews(
        @Path("restaurantId") restaurantId: String
    ): Response<RestaurantReviewsResponse>

    // 3. Admin/Staff: Filter Reviews (type: "restaurant" | "food" | "delivery" | "all")
    @GET("reviews")
    suspend fun listReviews(
        @Header("Authorization") token: String,
        @Query("type") type: String? = null,
        @Query("reported") reported: Boolean? = null,
        @Query("restaurantId") restaurantId: String? = null,
        @Query("search") search: String? = null
    ): Response<AdminReviewsResponse>

    // 4. Report Abusive Review
    @PATCH("reviews/{reviewId}/report")
    suspend fun reportAbuse(
        @Header("Authorization") token: String,
        @Path("reviewId") reviewId: String,
        @Body body: ReportAbuseRequest
    ): Response<GenericReviewResponse>

    // 5. Review Stats
    @GET("reviews/stats")
    suspend fun getReviewStats(
        @Header("Authorization") token: String
    ): Response<ReviewStatsResponse>

    // 6. Toggle Visibility
    @PATCH("reviews/{reviewId}/visibility")
    suspend fun toggleVisibility(
        @Header("Authorization") token: String,
        @Path("reviewId") reviewId: String
    ): Response<GenericReviewResponse>

    // 7. Admin Respond
    @PATCH("reviews/{reviewId}/respond")
    suspend fun respondToReview(
        @Header("Authorization") token: String,
        @Path("reviewId") reviewId: String,
        @Body body: AdminResponseRequest
    ): Response<GenericReviewResponse>

    // 8. Delete Review
    @DELETE("reviews/{reviewId}")
    suspend fun deleteReview(
        @Header("Authorization") token: String,
        @Path("reviewId") reviewId: String
    ): Response<DeleteResponse>
}
```

---

### 2. Kotlin Data Models
```kotlin
package com.hungrilla.model

import com.google.gson.annotations.SerializedName

// Submit Review Payload
data class SubmitReviewRequest(
    @SerializedName("orderId") val orderId: String,
    @SerializedName("restaurantId") val restaurantId: String? = null,
    @SerializedName("rating") val rating: Int,
    @SerializedName("foodRating") val foodRating: Int? = null,
    @SerializedName("deliveryRating") val deliveryRating: Int? = null,
    @SerializedName("reviewType") val reviewType: String = "restaurant", // "restaurant", "food", "delivery"
    @SerializedName("reviewText") val reviewText: String? = null,
    @SerializedName("images") val images: List<String> = emptyList()
)

// Report Abuse Payload
data class ReportAbuseRequest(
    @SerializedName("reportReason") val reportReason: String
)

data class AdminResponseRequest(
    @SerializedName("adminResponse") val adminResponse: String
)

// Review Object
data class ReviewItem(
    @SerializedName("id") val id: String,
    @SerializedName("customerName") val customerName: String?,
    @SerializedName("customerPhone") val customerPhone: String?,
    @SerializedName("customerImage") val customerImage: String?,
    @SerializedName("restaurantId") val restaurantId: String?,
    @SerializedName("restaurantName") val restaurantName: String?,
    @SerializedName("orderId") val orderId: String?,
    @SerializedName("orderTotal") val orderTotal: Double?,
    @SerializedName("deliveryPartnerName") val deliveryPartnerName: String?,
    @SerializedName("rating") val rating: Double,
    @SerializedName("foodRating") val foodRating: Double?,
    @SerializedName("deliveryRating") val deliveryRating: Double?,
    @SerializedName("reviewType") val reviewType: String,
    @SerializedName("reviewText") val reviewText: String?,
    @SerializedName("images") val images: List<String>?,
    @SerializedName("isVisible") val isVisible: Boolean,
    @SerializedName("isReported") val isReported: Boolean,
    @SerializedName("reportReason") val reportReason: String?,
    @SerializedName("adminResponse") val adminResponse: String?,
    @SerializedName("createdAt") val createdAt: String
)

// API Responses
data class AdminReviewsResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("reviews") val reviews: List<ReviewItem>
)

data class RestaurantReviewsResponse(
    @SerializedName("reviews") val reviews: List<ReviewItem>
)

data class ReviewSubmitResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("review") val review: ReviewItem
)

data class GenericReviewResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("review") val review: ReviewItem
)

data class DeleteResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("message") val message: String
)
```

---

## 💡 Quick Cheat Sheet for Android Developer

1. **Restaurant Review dekhna ho**:
   - URL: `/api/reviews?type=restaurant`
2. **Food Review dekhna ho**:
   - URL: `/api/reviews?type=food`
3. **Delivery Review dekhna ho**:
   - URL: `/api/reviews?type=delivery`
4. **Report Abuse (Reported reviews) dekhna ho**:
   - URL: `/api/reviews?reported=true`
5. **Customer review post kare**:
   - `POST /api/reviews` with body: `{ "orderId": "...", "rating": 5, "foodRating": 5, "deliveryRating": 4, "reviewType": "restaurant", "reviewText": "..." }`
6. **Kisi review ko report abuse karna ho**:
   - `PATCH /api/reviews/{reviewId}/report` with body: `{ "reportReason": "Spam / Abusive language" }`
