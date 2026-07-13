# 📱 Hungrilla — Android Developer Handover Guide

> **Ye document Android developer ke liye hai.**
> Yahan sab kuch milega jo project start karne ke liye chahiye.

---

## ✅ 1. IS FOLDER MEIN JO FILES HAIN — SAB PADHO

| File | Kya hai |
|---|---|
| `ANDROID_DEV_HANDOVER.md` | 👈 Ye file — Start yahan se karo |
| `ANDROID_INTEGRATION_GUIDE.md` | Main API guide — All endpoints with full request/response examples + Kotlin code |
| `SOCKET_EVENTS.md` | WebSocket (Socket.IO) events — Real-time tracking ke liye |
| `API_FULL_REFERENCE.md` | Complete API inventory — Sab endpoints ek jagah |
| `README.md` | Project overview |

---

## ✅ 2. PROJECT KYA HAI

**Hungrilla** ek multi-vendor food delivery platform hai — jaise Zomato/Swiggy.

### Tech Stack (Android dev ke liye relevant)
| Component | Technology |
|---|---|
| Backend | Node.js + Express |
| Real-time | Socket.IO v4.x |
| Auth | JWT Bearer Token |
| Payment | Razorpay |
| Database | MySQL (backend handles — Android dev ko direct access nahi) |
| Image Storage | Cloudinary |

---

## ✅ 3. API BASE URLs

> ⚠️ **Production URL abhi available nahi hai.** Jab tak deploy nahi hota, local ya staging URL use karo.

```
# Local Testing
API_BASE_URL = http://192.168.x.x:5000/api   ← Apna PC ka local IP
WS_URL       = ws://192.168.x.x:5000          ← WebSocket

# Android Emulator (localhost)
API_BASE_URL = http://10.0.2.2:5000/api
WS_URL       = ws://10.0.2.2:5000

# Production (baad mein milega)
API_BASE_URL = https://yourdomain.com/api
WS_URL       = wss://yourdomain.com
```

**Backend locally start karne ke liye:**
```bash
cd backend
npm run dev
```

---

## ✅ 4. USER ROLES

| Role | Android App | Kya kar sakta hai |
|---|---|---|
| `customer` | Customer App | Menu dekho, order karo, track karo |
| `delivery` | Delivery App | Orders dekho, accept karo, GPS bhejo |
| `admin` | Web only | Sab kuch (Android mein implement karna zaruri nahi) |

> 💡 **Customer App** aur **Delivery App** — dono same codebase mein different roles ke saath bana sakte ho.

---

## ✅ 5. AUTH FLOW (Sabse pehle implement karo)

```
1. POST /api/auth/login  → JWT token milta hai
2. Token ko EncryptedSharedPreferences mein store karo
3. Har API call mein header mein bhejo:
   Authorization: Bearer <jwt_token>
4. Token 7 din valid hai
```

---

## ✅ 6. QUICK API REFERENCE

### 🔐 Auth
| Method | Endpoint | Auth | Use |
|---|---|---|---|
| POST | `/api/auth/login` | ❌ | Login |
| POST | `/api/auth/signup` | ❌ | Register |
| GET | `/api/auth/me` | ✅ | Current user |
| POST | `/api/auth/logout` | ✅ | Logout |
| POST | `/api/auth/refresh` | ❌ | Token refresh |

### 🍔 Menu
| Method | Endpoint | Auth | Use |
|---|---|---|---|
| GET | `/api/menu` | ❌ | Sab items |
| GET | `/api/menu/:id` | ❌ | Single item |

### 🏪 Restaurants
| Method | Endpoint | Auth | Use |
|---|---|---|---|
| GET | `/api/restaurants` | ❌ | Restaurant list |
| GET | `/api/restaurants/:id` | ❌ | Single restaurant |
| GET | `/api/restaurants/:id/menu` | ❌ | Restaurant ka menu |
| GET | `/api/restaurants/:id/reviews` | ❌ | Reviews |
| POST | `/api/restaurants/:id/reviews` | ✅ (customer) | Review likhna |

### 📦 Orders
| Method | Endpoint | Auth | Roles | Use |
|---|---|---|---|---|
| POST | `/api/orders` | ✅ | customer | Order place |
| GET | `/api/orders/user/:userId` | ✅ | customer | My orders |
| GET | `/api/orders/partner/:partnerId` | ✅ | delivery | My deliveries |
| GET | `/api/orders` | ✅ | delivery,admin | All orders |
| PATCH | `/api/orders/:id/status` | ✅ | delivery,admin | Status update |
| PATCH | `/api/orders/:id/payment` | ✅ | delivery,admin | Payment update |
| PATCH | `/api/orders/:id/assign` | ✅ | delivery,admin | Order accept |
| PATCH | `/api/orders/:id/unassign` | ✅ | delivery,admin | Order release |
| PATCH | `/api/orders/:id/location` | ✅ | delivery | REST location |
| GET | `/api/orders/:id/tracking-route` | ✅ | customer,delivery | Route tracking |
| POST | `/api/orders/:id/delivery-verification/request` | ✅ | delivery | OTP generate |
| POST | `/api/orders/:id/delivery-verification/confirm` | ✅ | delivery | OTP confirm |

### 💳 Payments
| Method | Endpoint | Auth | Use |
|---|---|---|---|
| POST | `/api/payments/razorpay/create-order` | ✅ | Razorpay order |
| POST | `/api/payments/razorpay/verify` | ✅ | Payment verify |

### 🗺️ Other
| Method | Endpoint | Auth | Use |
|---|---|---|---|
| GET | `/api/delivery-zones` | ❌ | Serviceable areas |
| GET | `/api/master-data/cities` | ❌ | Cities list |
| GET | `/api/master-data/cuisines` | ❌ | Cuisine types |
| GET | `/api/master-data/tax` | ❌ | Tax info |
| GET | `/api/health` | ❌ | Server health check |
| PATCH | `/api/users/:id` | ✅ | Profile update |

### ⚡ WebSocket Events
| Direction | Event | Use |
|---|---|---|
| Client → Server | `delivery:location` | GPS bhejo (delivery app) |
| Server → Client | `order:updated` | Order changes suno |

---

## ✅ 7. ORDER STATUS FLOW

```
placed → confirmed → preparing → ready → out_for_delivery → delivered
                                                          ↘ cancelled
```

| Status | Delivery partner set kar sakta hai |
|---|---|
| `out_for_delivery` | ✅ Haan |
| Baaki sab | ❌ Nahi (admin/vendor karta hai) |

---

## ✅ 8. SCREEN → API MAPPING

### Customer App
| Screen | API |
|---|---|
| Splash / Auth Check | GET /api/auth/me |
| Login | POST /api/auth/login |
| Signup | POST /api/auth/signup |
| Home / Menu | GET /api/menu |
| Restaurant List | GET /api/restaurants |
| Restaurant Detail | GET /api/restaurants/:id |
| Menu Item Detail | GET /api/menu/:id |
| Check Pincode | GET /api/delivery-zones |
| Cart | Local state (no API needed) |
| Checkout | POST /api/orders |
| Payment | POST /api/payments/razorpay/create-order → verify |
| Order History | GET /api/orders/user/:userId |
| Order Tracking | GET /api/orders/user/:userId + WebSocket `order:updated` |
| Profile | GET /api/auth/me, PATCH /api/users/:id |

### Delivery App
| Screen | API |
|---|---|
| Login | POST /api/auth/login (role: delivery) |
| Available Orders | GET /api/orders → filter `deliveryPartnerId = null` |
| My Active Orders | GET /api/orders/partner/:partnerId |
| Accept Order | PATCH /api/orders/:id/assign |
| Update Order Status | PATCH /api/orders/:id/status |
| Collect COD Payment | PATCH /api/orders/:id/payment |
| Generate OTP | POST /api/orders/:id/delivery-verification/request |
| Confirm Delivery | POST /api/orders/:id/delivery-verification/confirm |
| Send Live Location | WebSocket `delivery:location` emit (every 5-10 sec) |

---

## ✅ 9. GRADLE DEPENDENCIES

```gradle
dependencies {
    // Retrofit for REST APIs
    implementation 'com.squareup.retrofit2:retrofit:2.9.0'
    implementation 'com.squareup.retrofit2:converter-gson:2.9.0'

    // OkHttp for HTTP + Logging
    implementation 'com.squareup.okhttp3:okhttp:4.11.0'
    implementation 'com.squareup.okhttp3:logging-interceptor:4.11.0'

    // Socket.IO for real-time
    implementation('io.socket:socket.io-client:2.1.0') {
        exclude group: 'org.json', module: 'json'
    }

    // Secure JWT storage
    implementation 'androidx.security:security-crypto:1.1.0-alpha06'

    // Razorpay Payment SDK
    implementation 'com.razorpay:checkout:1.6.33'

    // Google Maps (for delivery tracking)
    implementation 'com.google.android.gms:play-services-maps:18.2.0'
    implementation 'com.google.android.gms:play-services-location:21.0.1'
}
```

---

## ✅ 10. RETROFIT SETUP (Kotlin)

```kotlin
// ApiClient.kt
object ApiClient {
    private const val BASE_URL = "http://10.0.2.2:5000/api/" // Emulator
    
    private val okHttpClient = OkHttpClient.Builder()
        .addInterceptor { chain ->
            val token = TokenManager.getToken() // EncryptedSharedPreferences se
            val request = if (token != null) {
                chain.request().newBuilder()
                    .addHeader("Authorization", "Bearer $token")
                    .build()
            } else {
                chain.request()
            }
            chain.proceed(request)
        }
        .addInterceptor(HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BODY
        })
        .build()

    val retrofit: Retrofit = Retrofit.Builder()
        .baseUrl(BASE_URL)
        .client(okHttpClient)
        .addConverterFactory(GsonConverterFactory.create())
        .build()
}
```

---

## ✅ 11. SOCKET.IO SETUP (Kotlin)

```kotlin
// SocketManager.kt
object SocketManager {
    private var socket: Socket? = null

    fun connect(jwtToken: String) {
        val opts = IO.Options().apply {
            auth = mapOf("token" to "Bearer $jwtToken")
            transports = arrayOf(WebSocket.NAME)
            reconnection = true
            reconnectionAttempts = 5
            reconnectionDelay = 1000
        }
        socket = IO.socket("ws://10.0.2.2:5000", opts) // Emulator
        socket?.connect()
    }

    fun listenOrderUpdates(callback: (eventType: String, order: JSONObject) -> Unit) {
        socket?.on("order:updated") { args ->
            val payload = args[0] as? JSONObject ?: return@on
            val eventType = payload.optString("eventType")
            val order = payload.optJSONObject("order") ?: return@on
            callback(eventType, order)
        }
    }

    fun emitLocation(orderId: String, lat: Double, lng: Double) {
        val locationData = JSONObject().apply {
            put("orderId", orderId)
            put("location", JSONObject().apply {
                put("lat", lat)
                put("lng", lng)
                put("updatedAt", java.time.Instant.now().toString())
            })
        }
        socket?.emit("delivery:location", locationData)
    }

    fun disconnect() {
        socket?.disconnect()
        socket = null
    }
}
```

---

## ✅ 12. TOKEN STORAGE (Secure)

```kotlin
// TokenManager.kt
object TokenManager {
    private const val PREFS_NAME = "hungrilla_prefs"
    private const val KEY_TOKEN = "jwt_token"
    private var encryptedPrefs: SharedPreferences? = null

    fun init(context: Context) {
        val masterKey = MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()
        encryptedPrefs = EncryptedSharedPreferences.create(
            context, PREFS_NAME, masterKey,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    fun saveToken(token: String) = encryptedPrefs?.edit()?.putString(KEY_TOKEN, token)?.apply()
    fun getToken(): String? = encryptedPrefs?.getString(KEY_TOKEN, null)
    fun clearToken() = encryptedPrefs?.edit()?.remove(KEY_TOKEN)?.apply()
}
```

---

## ⚠️ 13. AVAILABLE APIs aur MISSING APIs

### ✅ Abhi Available:
- Login / Signup / Auth
- Menu browse
- Restaurant list
- Order placement (COD + Online Razorpay)
- Real-time order tracking (WebSocket)
- Delivery partner full flow
- OTP-based delivery confirmation

### ❌ Abhi Missing (baad mein backend banayega):
| Missing API | Impact |
|---|---|
| `POST /api/orders/:id/cancel` | Customer order cancel nahi kar sakta |
| `GET /api/orders/:id` | Single order by ID nahi milta |
| `POST /api/payments/razorpay/refund` | Refund nahi ho sakta |
| `POST /api/auth/password/reset` | Password reset nahi |
| `GET /api/notifications` | Push notifications nahi |
| `POST /api/coupons/validate` | Coupon nahi lagega |

> 💡 In missing features ke liye placeholder screens banana — "Coming Soon" ya disabled state.

---

## ✅ 14. ERROR RESPONSE FORMAT

Sab errors iss format mein aate hain:
```json
{
  "message": "Error description"
}
```

| HTTP Code | Matlab |
|---|---|
| `200` | Success |
| `201` | Created (order placed, signup success) |
| `400` | Bad request / Validation error |
| `401` | Login required / Token expired |
| `403` | Permission nahi (wrong role) |
| `404` | Not found |
| `409` | Conflict (username already exists) |
| `500` | Server error |

> ⚠️ **Note:** Error response kabhi kabhi `{ "error": "..." }` bhi ho sakta hai — dono handle karo.

---

## ✅ 15. RAZORPAY PAYMENT FLOW

```
1. POST /api/payments/razorpay/create-order
   → razorpay_order_id milta hai

2. Razorpay Android SDK se payment open karo
   → User pay karta hai
   → razorpay_payment_id milta hai

3. POST /api/payments/razorpay/verify
   → { razorpay_order_id, razorpay_payment_id, razorpay_signature }
   → 200 = Payment confirmed, order active ho gaya
```

---

## ✅ 16. TESTING

1. Backend start: `cd backend && npm run dev`
2. Emulator mein: `http://10.0.2.2:5000/api`
3. Real device mein: `http://192.168.X.X:5000/api` (same WiFi pe hona chahiye)
4. Postman collection: project root ke `reference/api_collection.json` mein hai

---

## 📞 17. CONTACTS / NEXT STEPS

- [ ] Backend developer se production URL lena
- [ ] Razorpay test API Key lena (`.env` file mein hai backend developer ke paas)
- [ ] Google Maps API Key lena (delivery tracking ke liye)
- [ ] Firebase project setup karna (push notifications ke liye — baad mein)

---

*Last Updated: July 2026 | Hungrilla Engineering Team*
