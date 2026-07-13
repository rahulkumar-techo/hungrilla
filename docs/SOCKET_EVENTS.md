# ⚡ Hungrilla — WebSocket Events Documentation

## Connection Setup

**URL:** `wss://yourdomain.com`
**Library:** Socket.IO v4.x

```kotlin
// Android (Kotlin) — Socket.IO connection
val opts = IO.Options().apply {
    auth = mapOf("token" to "Bearer YOUR_JWT_TOKEN")
    transports = arrayOf(WebSocket.NAME)  // Prefer WebSocket over polling
    reconnection = true
    reconnectionAttempts = 5
    reconnectionDelay = 1000
}
val socket = IO.socket("wss://yourdomain.com", opts)
socket.connect()
```

```dart
// Flutter (Dart) — Socket.IO connection
final socket = io('wss://yourdomain.com', OptionBuilder()
    .setTransports(['websocket'])
    .setAuth({'token': 'Bearer YOUR_JWT_TOKEN'})
    .enableReconnection()
    .build());
socket.connect();
```

---

## Authentication

The JWT token is **required** for WebSocket connection.
The server will reject the connection if the token is missing or expired.

On successful connection, the server automatically:
1. Adds you to room `user:{userId}` (receive YOUR order updates)
2. Adds you to room `role:{role}` (receive role-based broadcasts)

---

## Events Reference

### 📤 EMIT (Client → Server)

---

#### `delivery:location`
**Who sends:** Delivery partner app only
**When:** Every 5-10 seconds while on active delivery
**Purpose:** Broadcast real-time GPS to customer and admin

**Payload:**
```json
{
  "orderId": "order-1234567890-123",
  "location": {
    "lat": 28.6139,
    "lng": 77.2090,
    "updatedAt": "2026-06-03T06:30:00.000Z"
  }
}
```

**Validation:**
- `orderId` — must be an order assigned to this delivery partner
- `lat` — must be a valid number
- `lng` — must be a valid number
- If validation fails → silently ignored (no error event)

```kotlin
// Kotlin example
val locationData = JSONObject().apply {
    put("orderId", orderId)
    put("location", JSONObject().apply {
        put("lat", currentLocation.latitude)
        put("lng", currentLocation.longitude)
        put("updatedAt", Date().toISOString())
    })
}
socket.emit("delivery:location", locationData)
```

---

### 📥 LISTEN (Server → Client)

---

#### `order:updated`
**Who receives:** 
- All admins (`role:admin` room)
- All delivery partners (`role:delivery` room)
- The specific customer who placed the order (`user:{userId}` room)

**Trigger:** Any order change — status, payment, location, assignment, OTP

**Payload:**
```json
{
  "eventType": "status_changed",
  "message": "Order ORD-001 status updated to out_for_delivery.",
  "order": {
    "id": "order-1234567890-123",
    "userId": "user-abc-123",
    "customerName": "John Doe",
    "customerPhone": "9876543210",
    "customerLocation": {"lat": 28.6139, "lng": 77.2090},
    "items": [{"id": 1, "name": "Margherita Pizza", "price": 299, "quantity": 2}],
    "subtotal": 598,
    "deliveryCharge": 49,
    "totalAmount": 647,
    "deliveryAddress": "123 Main Street, CP",
    "pinCode": "110001",
    "paymentMethod": "cod",
    "paymentStatus": "pending",
    "orderStatus": "out_for_delivery",
    "deliveryPartnerId": "delivery-1",
    "deliveryPartnerName": "Raju Kumar",
    "partnerCurrentLocation": {"lat": 28.6100, "lng": 77.2050},
    "deliveryVerificationCode": "123456",
    "createdAt": "2026-06-03T06:00:00.000Z",
    "updatedAt": "2026-06-03T06:30:00.000Z"
  },
  "timestamp": "2026-06-03T06:30:00.000Z"
}
```

**All `eventType` values and their meaning:**

| eventType | Trigger API | What to do in app |
|---|---|---|
| `order_created` | POST /api/orders | Customer: show "Order Placed" screen |
| `status_changed` | PATCH /api/orders/:id/status | Update order status badge |
| `payment_changed` | PATCH /api/orders/:id/payment | Update payment status |
| `partner_assigned` | PATCH /api/orders/:id/assign | Customer: show partner name + tracking |
| `partner_unassigned` | PATCH /api/orders/:id/unassign | Customer: show "Finding partner..." |
| `location_updated` | Socket or REST location | Customer: update map marker |
| `otp_requested` | POST /delivery-verification/request | Customer: show OTP prominently |
| `delivered` | POST /delivery-verification/confirm | Customer: show "Delivered!" + rating prompt |

```kotlin
// Kotlin — Listen for order updates
socket.on("order:updated") { args ->
    val payload = args[0] as? JSONObject ?: return@on
    val eventType = payload.optString("eventType")
    val order = payload.optJSONObject("order") ?: return@on
    
    runOnUiThread {
        when (eventType) {
            "order_created" -> showOrderConfirmation(order)
            "status_changed" -> updateOrderStatus(order)
            "partner_assigned" -> showDeliveryPartnerInfo(order)
            "location_updated" -> updateMapMarker(order)
            "otp_requested" -> showOTPToCustomer(order.optString("deliveryVerificationCode"))
            "delivered" -> showDeliveredScreen(order)
        }
    }
}
```

```dart
// Flutter — Listen for order updates  
socket.on('order:updated', (data) {
    final payload = data as Map<String, dynamic>;
    final eventType = payload['eventType'] as String;
    final order = payload['order'] as Map<String, dynamic>;
    
    switch (eventType) {
        case 'order_created':
            showOrderConfirmation(order);
            break;
        case 'status_changed':
            updateOrderStatus(order);
            break;
        case 'location_updated':
            updateMapPin(
                order['partnerCurrentLocation']['lat'],
                order['partnerCurrentLocation']['lng']
            );
            break;
        case 'delivered':
            showDeliveredScreen();
            break;
    }
});
```

---

## Connection Lifecycle Events

```kotlin
// Connected
socket.on(Socket.EVENT_CONNECT) { 
    Log.d("Socket", "Connected to Hungrilla server")
}

// Disconnected
socket.on(Socket.EVENT_DISCONNECT) { args ->
    Log.d("Socket", "Disconnected: ${args[0]}")
    // Show "Offline" indicator in UI
}

// Connection error
socket.on(Socket.EVENT_CONNECT_ERROR) { args ->
    val error = args[0] as? Exception
    Log.e("Socket", "Connection error: ${error?.message}")
    // Token expired? → Logout and re-login
}
```

---

## Best Practices

### For Customer App
1. Connect to socket **after** successful login
2. Listen for `order:updated` on order tracking screen
3. On `location_updated` event → update map marker smoothly
4. On `otp_requested` → show OTP clearly to the customer
5. Disconnect socket on logout/app background

### For Delivery App
1. Connect to socket after login
2. Emit `delivery:location` every **5-10 seconds** when on active delivery
3. Stop emitting when order is delivered or no active order
4. Listen for `order:updated` → `order_created` event to know about new orders
5. Use GPS background service for location (not just foreground)

### Location Update Frequency
```kotlin
// Recommended: every 5 seconds while delivering
handler.postDelayed(object : Runnable {
    override fun run() {
        if (hasActiveOrder && isConnected) {
            emitLocation()
        }
        handler.postDelayed(this, 5000) // 5 seconds
    }
}, 5000)
```

---

## Connection Flow Diagram

```
Customer App                    Server                    Delivery App
     |                            |                            |
     |--[connect with token]----->|                            |
     |<-[join user:userId room]---|                            |
     |                            |<---[connect with token]----|
     |                            |---[join role:delivery]--->|
     |                            |                            |
     |                            |<--[delivery:location emit]--|
     |                            |---emit location_updated--->|
     |<--[order:updated event]----|                            |
     | (update map marker)        |                            |
     |                            |                            |
```
