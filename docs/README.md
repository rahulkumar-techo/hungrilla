# 📱 Hungrilla Android App — README

## Project Overview
This folder contains everything an **Android/Flutter developer** needs to build the 
Hungrilla mobile app without access to the source code.

---

## Files in This Folder

| File | Purpose |
|---|---|
| `ANDROID_INTEGRATION_GUIDE.md` | **START HERE** — Full API guide with Kotlin code |
| `SOCKET_EVENTS.md` | Real-time WebSocket events reference |
| `api_collection.json` | Import into Postman/Insomnia to test all APIs |
| `CUSTOMER_MODULE_APIS.md` | Quick reference for customer features |
| `DELIVERY_MODULE_APIS.md` | Quick reference for delivery partner features |

---

## Quick Start for Developer

### Step 1: Import Postman Collection
1. Open Postman
2. Click **Import**
3. Select `api_collection.json`
4. Set `base_url` variable to the server URL (ask the project owner)
5. Login → copy token → paste into `token` variable
6. Test all endpoints

### Step 2: Read the Guide
- For **customer app** → Read `ANDROID_INTEGRATION_GUIDE.md` → "Customer App" section
- For **delivery app** → Read `ANDROID_INTEGRATION_GUIDE.md` → "Delivery App" section
- For **real-time features** → Read `SOCKET_EVENTS.md`

---

## Tech Stack (Backend)
- **Server:** Node.js + Express
- **Real-time:** Socket.IO v4
- **Database:** MySQL
- **Auth:** JWT (Bearer token)
- **Image Upload:** Cloudinary (for profile/menu images)

---

## App Modules Required

### Customer App
- [ ] Auth (Login / Signup)
- [ ] Menu browsing
- [ ] Search & filters
- [ ] Cart management
- [ ] Checkout + address selection
- [ ] Order placement
- [ ] Real-time order tracking (map)
- [ ] Order history
- [ ] Profile management

### Delivery Partner App
- [ ] Auth (Login)
- [ ] View available orders
- [ ] Accept/self-assign order
- [ ] Live location sharing (background GPS)
- [ ] Status updates (preparing → out_for_delivery)
- [ ] COD payment collection
- [ ] OTP verification for delivery confirmation
- [ ] Earnings view (Phase 5+)

---

## Important Notes for Developer

1. **No OTP login currently** — Login uses username + password only
   - Phase 1 upgrade will add phone OTP login
   
2. **Token expiry** — JWT expires in 7 days. No refresh token yet (Phase 1 will add)
   - For now: prompt re-login if 401 error

3. **Image uploads** — Not in current API. Use Cloudinary SDK directly in the app
   - Cloudinary credentials: Ask project owner

4. **Maps** — Use Google Maps SDK. The server provides lat/lng coordinates
   - For routing: call `/api/orders/:id/tracking-route` endpoint

5. **Push Notifications** — Not in backend yet (Phase 7)
   - For now: use Socket.IO for real-time updates
   - Future: Firebase Cloud Messaging (FCM) will be integrated

6. **Payment** — Razorpay is partially integrated on backend
   - COD works fully
   - Online payment (Razorpay): test with Razorpay test credentials

---

## Contact
For any API questions, send the error response (status code + response body) to the backend developer.

---
```js
const DriverScreen = () => {
    const { liveLocation, isMoving, isTracking, startLiveTracking, stopLiveTracking } = useLocation();

    useEffect(() => {
        startLiveTracking({
            distanceIntervalMeters: 20,   // GPS tick every ~20m
            syncDistanceThresholdMeters: 30, // push to backend every ~30m
            syncIntervalMs: 10000,        // or at least every 10s
        });

        return () => stopLiveTracking(); // stop when leaving the delivery screen
    }, []);

    return (
        <View>
            <Text>{isMoving ? "🚴 En route" : "🛑 Stopped"}</Text>
            <Text>Speed: {liveLocation?.speed?.toFixed(1) ?? "-"} m/s</Text>
        </View>
    );
};
```