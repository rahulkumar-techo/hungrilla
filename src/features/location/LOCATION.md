# Location Hooks — Usage Guide

Two separate hooks: `useCustomerLocation` (one-shot lookups) and `useDriverLocation` (continuous tracking). Don't mix them — customer screens should never import the driver hook and vice versa.

---

## `useDriverLocation()`

Use on: **driver/delivery screens only** — active trip screen, navigation screen, "on the way" status screen.
Don't use on: login, profile, order history, or any screen not tied to an active delivery.

```tsx
import { useEffect } from "react";
import { useDriverLocation, DRIVER_UI_TOKENS } from "@/hooks/useDriverLocation";

const ActiveDeliveryScreen = () => {
    const {
        liveLocation,       // latest {lat, lng, speed, heading, timestamp} — use for map marker position
        isMoving,           // true if driver is currently moving — use to show "En route" vs "Stopped"
        isTracking,         // true while GPS watch is active — use to gate UI (e.g. disable "Complete" if not tracking)
        isThrottled,        // true when battery is low and ping rate has been slowed — optionally show a subtle indicator
        batteryLevel,       // 0–1 device battery — use for a battery icon/percentage in the driver header
        shouldPromptCharge, // true if battery is draining fast and unplugged — show a "please charge" banner
        isOnline,           // false if network is down — location is buffering locally, show a "reconnecting" badge
        startTracking,      // call once when the trip/shift starts
        stopTracking,       // call once when the trip/shift ends
    } = useDriverLocation();

    // Start tracking when this screen mounts (trip accepted / shift started).
    useEffect(() => {
        startTracking({
            baseDistanceIntervalMeters: 20, // GPS tick every ~20m at full battery
            baseSyncIntervalMs: 10000,      // push to backend at least every 10s
        });

        // NOTE: intentionally NOT calling stopTracking() in this cleanup.
        // Tracking is root-scoped — it should survive navigating to a sub-screen
        // (e.g. chat, order details) mid-delivery, not stop on unmount.
    }, []);

    // Call this explicitly from a "Complete Delivery" / "End Shift" button,
    // not from a useEffect cleanup — that's the only correct place to stop tracking.
    const onCompleteDelivery = () => {
        stopTracking();
        // ...navigate away, mark order complete, etc.
    };

    return (
        <View style={{ padding: DRIVER_UI_TOKENS.spacing }}>
            <Text style={{ fontSize: DRIVER_UI_TOKENS.fontSize.action, color: DRIVER_UI_TOKENS.colors.text }}>
                {isMoving ? "🚴 En route" : "🛑 Stopped"}
            </Text>

            {!isOnline && <Text>Offline — location will sync once reconnected</Text>}
            {shouldPromptCharge && <Text style={{ color: DRIVER_UI_TOKENS.colors.warning }}>Battery draining fast — please plug in</Text>}

            <Pressable
                onPress={onCompleteDelivery}
                style={{ minHeight: DRIVER_UI_TOKENS.minTouchTarget, backgroundColor: DRIVER_UI_TOKENS.colors.primary }}
            >
                <Text>Complete Delivery</Text>
            </Pressable>
        </View>
    );
};
```

**Rules of thumb**
- `startTracking()` → trip/shift **start** (e.g. "Accept Order", "Go Online").
- `stopTracking()` → trip/shift **end** (e.g. "Complete Delivery", "Go Offline"), triggered by a button, never by unmount.
- Use `DRIVER_UI_TOKENS` for any button/slider on driver screens — larger touch targets and high-contrast colors for one-handed, mounted, sunlight use.
- `isThrottled` / `shouldPromptCharge` are informational — don't block actions on them, just surface a banner/icon.

---

## `useCustomerLocation()`

Use on: **customer-facing screens** that need "your current location" once — address auto-fill, home screen greeting, delivery-address confirmation.
Don't use for: continuous tracking, live map following, or anything that needs updates while the screen is open.

```tsx
import { useEffect } from "react";
import { useLocation } from "@/hooks/useCustomerLocation"; // exported as useLocation

const HomeScreen = () => {
    const {
        location,                  // resolved {lat, lng, components} after refreshLocation/syncIfLocationChanged — use to display current address
        errorMsg,                  // set if permission denied or GPS/geocoding failed — show a fallback UI
        isLoading,                 // true while fetching — show a skeleton/spinner
        hasPermission,             // current OS permission state — use to conditionally show "Enable Location" prompt
        checkPermission,           // read-only probe, does NOT prompt — call on screen focus to decide whether to show a permission banner
        refreshLocation,           // one-shot: get current location + address + always sync to backend
        getAddressByCurrentLocation, // reverse-geocode ANY {lat, lng} (e.g. a map pin drop) — no GPS, no backend call
        updateLocation,            // push an arbitrary {lat, lng} to backend — no GPS, no geocoding
        syncIfLocationChanged,     // get current location + address, only syncs to backend if moved beyond a distance threshold
    } = useLocation();

    // Typical home-screen flow: get current address for display, but only
    // write to the backend if the user actually moved since last time.
    useEffect(() => {
        checkPermission(); // just check, don't prompt yet
    }, []);

    const handleUseCurrentLocation = async () => {
        // Prompts for permission if needed, fetches GPS + address, syncs backend unconditionally.
        await refreshLocation();
    };

    const handleAppOpen = async (user: { currentLocation?: { lat: number; lng: number } }) => {
        // Prompts for permission if needed, fetches GPS + address,
        // but only pings the backend if the user moved >300m from user.currentLocation.
        await syncIfLocationChanged(user.currentLocation, 300);
    };

    const handleMapPinDrop = async (pin: { lat: number; lng: number }) => {
        // No GPS, no backend write — just resolve the address for a point the user picked manually.
        const address = await getAddressByCurrentLocation(pin);
        return address?.area;
    };

    return (
        <View>
            {isLoading && <Text>Locating…</Text>}
            {errorMsg && <Text>{errorMsg}</Text>}
            {location && <Text>{location.components.area}</Text>}
        </View>
    );
};
```

**Rules of thumb**
- `refreshLocation()` → user explicitly taps "Use current location" (always syncs).
- `syncIfLocationChanged()` → automatic background check on app open/screen focus (syncs only if moved).
- `getAddressByCurrentLocation()` → resolving a point that ISN'T the device's live GPS (map pin, saved address, search result).
- `updateLocation()` → you already have coords from somewhere and just need to persist them (no GPS, no geocoding).
- `checkPermission()` → decide whether to show a permission-request UI; never triggers the OS prompt itself.

# Driver Perspective Tracking Checklist

### 📱 Device & OS Compliance
* **Persistent Android Notification:** Prevents OS from killing background tracking.
* **iOS Background Tracking Flags:** Enables continuous telemetry when app is closed.
* **Permission Fallbacks:** Alerts user if background tracking is accidentally disabled.

### 📡 Data & Network Resilience
* **Offline Storage Cache:** Saves coordinates to local storage during cell drops.
* **Auto Batch Re-sync:** Flushes stored points chronologically when network returns.
* **GPS Jitter Filtering:** Ignores minor drift when driver is stationary.

### 🗺️ Visuals & Map Interface
* **Marker Angle Rotation:** Rotates vehicle arrow based on device compass heading.
* **Smooth Position Interpolation:** Glides vehicle icon instead of letting it jump.
* **External Navigation Deep-links:** Offers one-tap routing into Google Maps or Waze.

### 🛡️ Safety & Power Optimization
* **Adaptive Battery Throttling:** Lowers ping intervals when phone battery is low.
* **High-Contrast Touch Targets:** Uses large buttons/sliders easily clickable on mounts.
* **Charger Reminder Alerts:** Prompts driver to plug in when battery drains quickly.

### ⚙️ Architecture & Logic Stability
* **Root-Scoped Task Registration:** Places location loops outside React rendering lifecycles.
* **Memoized Hook API Hooks:** Employs `useCallback` to prevent infinite component re-renders.
* **Garbage Collection Unsubscribes:** Cleans up listeners on unmount to stop memory leaks.

