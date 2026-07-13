# 🛠️ Hungrilla — Complete Tech Stack

> **Android Developer ke liye** — Website mein kya use hua hai, Android mein kya use karna chahiye.

---

## 🌐 WEBSITE (Existing) TECH STACK

### Frontend (Web)
| Technology | Version | Purpose |
|---|---|---|
| **React** | v19 | UI Framework |
| **TypeScript** | Latest | Type safety |
| **Vite** | Latest | Build tool / Dev server |
| **Tailwind CSS** | v4 | Utility-first styling |
| **React Router** | v7 | Client-side routing |
| **Framer Motion** | Latest | Animations |
| **Axios** | Latest | HTTP client |
| **Socket.IO Client** | v4.x | WebSocket / real-time |
| **Leaflet.js** | Latest | Interactive maps |
| **Lucide React** | Latest | Icon library |
| **Razorpay SDK** | Web | Payment checkout |

### Backend (Node.js)
| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | v24 | Runtime |
| **Express.js** | Latest | REST API framework |
| **Socket.IO** | v4.x | WebSocket server |
| **mysql2** | Latest | MySQL database driver |
| **JWT** | Latest | Authentication tokens |
| **Scrypt** | Node built-in | Password hashing |
| **Cloudinary** | Latest | Image storage |
| **Razorpay SDK** | Node | Payment verification |
| **Nodemon** | Latest | Dev auto-restart |

### Database
| Technology | Purpose |
|---|---|
| **MySQL** | Primary database |
| **Hostinger MySQL** | Production hosting |

### Infrastructure
| Technology | Purpose |
|---|---|
| **Hostinger** | Web hosting |
| **Cloudinary** | Image CDN |
| **Razorpay** | Payment gateway |
| **OpenStreetMap** | Map tiles (free) |
| **Google Maps API** | Tracking routes (optional) |

---

## 📱 ANDROID APP — RECOMMENDED TECH STACK

### Language
```
Kotlin (recommended) — Modern, concise, official Android language
Java (alternative)   — If Kotlin experience nahi hai
```

### Architecture Pattern
```
MVVM (Model-View-ViewModel) — Android ka standard pattern
├── Model     → Data classes + Repository + API calls
├── ViewModel → Business logic + LiveData/StateFlow
└── View      → Activity/Fragment/Composable
```

---

### Core Libraries — Gradle (app/build.gradle)

```gradle
dependencies {

    // ── Core Android ──────────────────────────────────────────
    implementation 'androidx.core:core-ktx:1.12.0'
    implementation 'androidx.appcompat:appcompat:1.7.0'
    implementation 'com.google.android.material:material:1.11.0'
    implementation 'androidx.constraintlayout:constraintlayout:2.1.4'

    // ── Lifecycle (ViewModel + LiveData) ──────────────────────
    implementation 'androidx.lifecycle:lifecycle-viewmodel-ktx:2.7.0'
    implementation 'androidx.lifecycle:lifecycle-livedata-ktx:2.7.0'
    implementation 'androidx.lifecycle:lifecycle-runtime-ktx:2.7.0'

    // ── Navigation ────────────────────────────────────────────
    implementation 'androidx.navigation:navigation-fragment-ktx:2.7.7'
    implementation 'androidx.navigation:navigation-ui-ktx:2.7.7'

    // ── Networking (REST API) ─────────────────────────────────
    implementation 'com.squareup.retrofit2:retrofit:2.9.0'
    implementation 'com.squareup.retrofit2:converter-gson:2.9.0'
    implementation 'com.squareup.okhttp3:okhttp:4.11.0'
    implementation 'com.squareup.okhttp3:logging-interceptor:4.11.0'

    // ── Real-time (Socket.IO) ─────────────────────────────────
    implementation('io.socket:socket.io-client:2.1.0') {
        exclude group: 'org.json', module: 'json'
    }

    // ── Secure Storage (JWT Token) ───────────────────────────
    implementation 'androidx.security:security-crypto:1.1.0-alpha06'

    // ── Image Loading ─────────────────────────────────────────
    implementation 'com.github.bumptech.glide:glide:4.16.0'
    // OR Coil (Kotlin-native):
    // implementation 'io.coil-kt:coil:2.5.0'

    // ── Maps ──────────────────────────────────────────────────
    implementation 'com.google.android.gms:play-services-maps:18.2.0'
    implementation 'com.google.android.gms:play-services-location:21.0.1'

    // ── Payment ───────────────────────────────────────────────
    implementation 'com.razorpay:checkout:1.6.33'

    // ── Coroutines (Async) ────────────────────────────────────
    implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.3'

    // ── DataStore (Preferences) ───────────────────────────────
    implementation 'androidx.datastore:datastore-preferences:1.0.0'
}
```

---

### API Communication — Retrofit Setup

```kotlin
// ApiService.kt
interface ApiService {

    // Auth
    @POST("auth/login")
    suspend fun login(@Body body: LoginRequest): Response<LoginResponse>

    @POST("auth/signup")
    suspend fun signup(@Body body: SignupRequest): Response<LoginResponse>

    @GET("auth/me")
    suspend fun getMe(): Response<MeResponse>

    // Menu
    @GET("menu")
    suspend fun getMenu(): Response<MenuResponse>

    // Restaurants
    @GET("restaurants")
    suspend fun getRestaurants(): Response<RestaurantListResponse>

    @GET("restaurants/{id}/menu")
    suspend fun getRestaurantMenu(@Path("id") id: String): Response<MenuResponse>

    // Orders
    @POST("orders")
    suspend fun placeOrder(@Body body: PlaceOrderRequest): Response<OrderResponse>

    @GET("orders/user/{userId}")
    suspend fun getUserOrders(@Path("userId") userId: String): Response<OrdersResponse>

    @GET("orders/partner/{partnerId}")
    suspend fun getPartnerOrders(@Path("partnerId") partnerId: String): Response<OrdersResponse>

    @PATCH("orders/{id}/status")
    suspend fun updateOrderStatus(@Path("id") id: String, @Body body: StatusUpdateRequest): Response<OrderResponse>

    @PATCH("orders/{id}/assign")
    suspend fun assignOrder(@Path("id") id: String, @Body body: AssignRequest): Response<OrderResponse>

    @PATCH("orders/{id}/payment")
    suspend fun updatePayment(@Path("id") id: String, @Body body: PaymentStatusRequest): Response<OrderResponse>

    @POST("orders/{id}/delivery-verification/request")
    suspend fun requestOTP(@Path("id") id: String): Response<OrderResponse>

    @POST("orders/{id}/delivery-verification/confirm")
    suspend fun confirmOTP(@Path("id") id: String, @Body body: OTPRequest): Response<OrderResponse>

    // Payments
    @POST("payments/razorpay/create-order")
    suspend fun createRazorpayOrder(@Body body: RazorpayCreateRequest): Response<RazorpayOrderResponse>

    @POST("payments/razorpay/verify")
    suspend fun verifyRazorpayPayment(@Body body: RazorpayVerifyRequest): Response<GenericResponse>

    // Zones
    @GET("delivery-zones")
    suspend fun getDeliveryZones(): Response<ZonesResponse>

    // Health
    @GET("health")
    suspend fun healthCheck(): Response<HealthResponse>
}
```

---

### Real-time — Socket.IO Manager

```kotlin
// SocketManager.kt — Singleton
object SocketManager {
    private var socket: Socket? = null
    private var isConnected = false

    fun connect(jwtToken: String) {
        if (isConnected) return

        val opts = IO.Options().apply {
            auth = mapOf("token" to "Bearer $jwtToken")
            transports = arrayOf(WebSocket.NAME)
            reconnection = true
            reconnectionAttempts = Int.MAX_VALUE
            reconnectionDelay = 1000
            reconnectionDelayMax = 10000
        }

        socket = IO.socket(BuildConfig.WS_URL, opts)
        socket?.connect()
        isConnected = true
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
        val data = JSONObject().apply {
            put("orderId", orderId)
            put("location", JSONObject().apply {
                put("lat", lat)
                put("lng", lng)
                put("updatedAt", System.currentTimeMillis())
            })
        }
        socket?.emit("delivery:location", data)
    }

    fun disconnect() {
        socket?.disconnect()
        socket = null
        isConnected = false
    }
}
```

---

### Secure Token Storage

```kotlin
// TokenManager.kt
object TokenManager {
    private const val PREFS_NAME = "hungrilla_secure_prefs"
    private const val KEY_TOKEN = "jwt_token"
    private const val KEY_USER_ID = "user_id"
    private const val KEY_ROLE = "user_role"

    private var prefs: SharedPreferences? = null

    fun init(context: Context) {
        val masterKey = MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()
        prefs = EncryptedSharedPreferences.create(
            context, PREFS_NAME, masterKey,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    fun saveSession(token: String, userId: String, role: String) {
        prefs?.edit()?.apply {
            putString(KEY_TOKEN, token)
            putString(KEY_USER_ID, userId)
            putString(KEY_ROLE, role)
            apply()
        }
    }

    fun getToken(): String? = prefs?.getString(KEY_TOKEN, null)
    fun getUserId(): String? = prefs?.getString(KEY_USER_ID, null)
    fun getRole(): String? = prefs?.getString(KEY_ROLE, null)
    fun isLoggedIn(): Boolean = getToken() != null

    fun clearSession() {
        prefs?.edit()?.clear()?.apply()
    }
}
```

---

### Maps (Google Maps SDK)

```kotlin
// In your tracking fragment/activity
class OrderTrackingFragment : Fragment(), OnMapReadyCallback {

    private lateinit var googleMap: GoogleMap
    private var deliveryMarker: Marker? = null
    private var customerMarker: Marker? = null

    override fun onMapReady(map: GoogleMap) {
        googleMap = map

        // Customer location marker (red)
        customerMarker = googleMap.addMarker(
            MarkerOptions()
                .position(LatLng(customerLat, customerLng))
                .title("Your Location")
                .icon(BitmapDescriptorFactory.defaultMarker(BitmapDescriptorFactory.HUE_RED))
        )

        // Delivery partner marker (orange/green)
        deliveryMarker = googleMap.addMarker(
            MarkerOptions()
                .position(LatLng(partnerLat, partnerLng))
                .title("Delivery Partner")
                .icon(BitmapDescriptorFactory.defaultMarker(BitmapDescriptorFactory.HUE_ORANGE))
        )
    }

    // Called on WebSocket "location_updated" event
    fun updateDeliveryLocation(lat: Double, lng: Double) {
        val newPos = LatLng(lat, lng)
        deliveryMarker?.let { marker ->
            // Smooth animation
            MarkerAnimation.animateTo(marker, newPos, LatLngInterpolator.Spherical())
        }
    }
}
```

---

### Payment — Razorpay

```kotlin
// In CheckoutActivity
class CheckoutActivity : AppCompatActivity(), PaymentResultWithDataListener {

    private fun startRazorpayPayment(razorpayOrderId: String, amount: Int) {
        val checkout = Checkout()
        checkout.setKeyID(BuildConfig.RAZORPAY_KEY_ID) // from .env

        val options = JSONObject().apply {
            put("name", "Hungrilla")
            put("description", "Food Order")
            put("order_id", razorpayOrderId)
            put("amount", amount) // in paise
            put("currency", "INR")
            put("prefill", JSONObject().apply {
                put("contact", userPhone)
            })
            put("theme", JSONObject().apply {
                put("color", "#EF4444") // Brand red
            })
        }

        checkout.open(this, options)
    }

    override fun onPaymentSuccess(razorpayPaymentId: String, paymentData: PaymentData?) {
        // Verify with backend
        viewModel.verifyPayment(
            razorpayOrderId = currentRazorpayOrderId,
            razorpayPaymentId = razorpayPaymentId,
            razorpaySignature = paymentData?.signature ?: ""
        )
    }

    override fun onPaymentError(code: Int, message: String?, paymentData: PaymentData?) {
        showToast("Payment failed: $message")
    }
}
```

---

### Project Folder Structure (Recommended)

```
app/
└── src/main/
    ├── java/com/hungrilla/
    │   ├── data/
    │   │   ├── api/
    │   │   │   ├── ApiService.kt
    │   │   │   ├── ApiClient.kt
    │   │   │   └── models/          ← Request/Response data classes
    │   │   ├── repository/
    │   │   │   ├── AuthRepository.kt
    │   │   │   ├── OrderRepository.kt
    │   │   │   └── MenuRepository.kt
    │   │   └── local/
    │   │       ├── TokenManager.kt
    │   │       └── CartManager.kt   ← Local cart state
    │   ├── ui/
    │   │   ├── auth/                ← Login, Signup screens
    │   │   ├── home/                ← Landing, Restaurant list
    │   │   ├── menu/                ← Menu, Dish detail
    │   │   ├── cart/                ← Cart, Checkout
    │   │   ├── orders/              ← Order history, Tracking
    │   │   ├── profile/             ← User profile
    │   │   └── delivery/            ← Delivery partner screens
    │   ├── socket/
    │   │   └── SocketManager.kt
    │   ├── utils/
    │   │   ├── Extensions.kt
    │   │   └── Constants.kt
    │   └── HungrillaApp.kt          ← Application class
    └── res/
        ├── layout/                  ← XML layouts
        ├── drawable/                ← Icons, backgrounds, gradients
        ├── values/
        │   ├── colors.xml           ← Brand colors
        │   ├── strings.xml
        │   └── themes.xml
        └── font/                    ← Inter, Playfair Display fonts
```

---

### colors.xml — Brand Colors

```xml
<!-- res/values/colors.xml -->
<resources>
    <!-- Primary Brand -->
    <color name="primary">#EF4444</color>
    <color name="primary_dark">#DC2626</color>
    <color name="primary_light">#FCA5A5</color>
    <color name="accent">#F97316</color>

    <!-- Status -->
    <color name="success">#22C55E</color>
    <color name="warning">#F59E0B</color>
    <color name="error">#EF4444</color>
    <color name="info">#3B82F6</color>

    <!-- Backgrounds -->
    <color name="bg_main">#FAFAFA</color>
    <color name="bg_card">#FFFFFF</color>
    <color name="bg_dark">#1A1A2E</color>

    <!-- Text -->
    <color name="text_primary">#1A1A2E</color>
    <color name="text_secondary">#6B7280</color>
    <color name="text_light">#9CA3AF</color>

    <!-- Order Status -->
    <color name="status_placed">#DBEAFE</color>
    <color name="status_preparing">#FEF3C7</color>
    <color name="status_out_for_delivery">#DBEAFE</color>
    <color name="status_delivered">#DCFCE7</color>
    <color name="status_cancelled">#FEE2E2</color>
</resources>
```

---

### Constants.kt

```kotlin
// utils/Constants.kt
object Constants {
    // API
    const val BASE_URL = "http://10.0.2.2:5000/api/"  // Emulator
    // const val BASE_URL = "https://yourdomain.com/api/"  // Production

    // WebSocket
    const val WS_URL = "ws://10.0.2.2:5000"
    // const val WS_URL = "wss://yourdomain.com"  // Production

    // Razorpay
    const val RAZORPAY_KEY_ID = "rzp_test_xxxxxxxx"  // Get from backend dev

    // Location
    const val LOCATION_EMIT_INTERVAL_MS = 5000L  // 5 seconds

    // Order Status
    const val STATUS_PLACED = "placed"
    const val STATUS_CONFIRMED = "confirmed"
    const val STATUS_PREPARING = "preparing"
    const val STATUS_READY = "ready"
    const val STATUS_OUT_FOR_DELIVERY = "out_for_delivery"
    const val STATUS_DELIVERED = "delivered"
    const val STATUS_CANCELLED = "cancelled"
}
```

---

## 🏗️ FULL SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────┐
│                   CLIENT LAYER                       │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │ Android App  │  │  React Web   │  │  Vendor   │  │
│  │ (Customer +  │  │  (Customer + │  │  Web App  │  │
│  │  Delivery)   │  │  Admin)      │  │           │  │
│  └──────┬───────┘  └──────┬───────┘  └─────┬─────┘  │
└─────────┼─────────────────┼────────────────┼─────────┘
          │ REST API         │ REST API       │ REST API
          │ + WebSocket      │ + WebSocket    │
          ▼                  ▼                ▼
┌─────────────────────────────────────────────────────┐
│               BACKEND (Node.js + Express)            │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │
│  │ REST API │  │Socket.IO │  │   Middleware      │   │
│  │ Routes   │  │ Server   │  │ Auth + Validation │   │
│  └────┬─────┘  └────┬─────┘  └──────────────────┘   │
│       │              │                               │
│  ┌────▼──────────────▼───────────────────────────┐   │
│  │          database.js (God File)               │   │
│  │        SQL Queries + Connection Pool          │   │
│  └───────────────────┬───────────────────────────┘   │
└──────────────────────┼──────────────────────────────┘
                       │
          ┌────────────▼───────────┐
          │     MySQL Database     │
          │  (Hostinger / Local)   │
          └────────────────────────┘
                       
External Services:
  ├── Cloudinary (Image CDN)
  ├── Razorpay (Payment Gateway)
  └── Google Maps API (Route tracking)
```

---

## 📋 MINIMUM ANDROID REQUIREMENTS

| Requirement | Value |
|---|---|
| **Min SDK** | API 26 (Android 8.0) |
| **Target SDK** | API 34 (Android 14) |
| **Compile SDK** | API 34 |
| **Language** | Kotlin |
| **Architecture** | MVVM |
| **Permissions needed** | INTERNET, ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION, ACCESS_BACKGROUND_LOCATION |

### AndroidManifest.xml Permissions
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<!-- For background GPS (delivery app) -->
<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
<!-- For secure storage -->
<uses-permission android:name="android.permission.USE_BIOMETRIC" />
```

---

*Hungrilla Tech Stack Reference — Android v1.0 | July 2026*
