# Hungrilla



A modern React Native food delivery app built with Expo SDK 57, Expo Router, and TypeScript.

## Hungrilla App flow :

![UserDashboard](./assets\flow-doc/hungrilla-app-flow.png)

# ADB Display Emulation Instructions

System instructions and automation scripts for switching Android device profiles between standard smartphone layout and tablet emulation mode.

---

## 🚀 Quick Execution Scripts

### Switch to Tablet Mode
Copy and paste this single block into your terminal to instantly trigger the tablet layout:
```bash
adb shell wm size 1280x800 && adb shell wm density 160 && adb shell am force-stop com.android.systemui
```

### Restore Stock Phone Mode
Copy and paste this block to completely wipe all overrides and return the device to factory settings:
```bash
adb shell wm size reset && adb shell wm density reset && adb shell am force-stop com.android.systemui
```

---

## 🛠️ Step-by-Step Instructions

### Profile 1: Tablet Emulation (16:10 Aspect Ratio)
Execute these individual commands to emulate a standard tablet environment for UI layout testing:

1. **Set canvas size:**
   ```bash
   adb shell wm size 1280x800
   ```
2. **Inject low-density DPI threshold (forces multi-pane UI):**
   ```bash
   adb shell wm density 160
   ```
3. **Reload system environment:**
   ```bash
   adb shell am force-stop com.android.systemui
   ```

### Profile 2: Factory Reset
Execute these individual commands to safely return the display to its hardware default baseline:

1. **Clear custom size canvas:**
   ```bash
   adb shell wm size reset
   ```
2. **Clear custom density profile:**
   ```bash
   adb shell wm density reset
   ```
3. **Refresh system environment:**
   ```bash
   adb shell am force-stop com.android.systemui
   ```

---

## 🛑 Critical System Validations

Before running any emulation profiles, verify system status using the following operational checks:

* **Check current display state:** Run `adb shell wm size` and `adb shell wm density` to read current parameters before modification.
* **Security lockouts:** Ensure **"USB debugging (Security settings)"** is explicitly toggled on in Android Developer Options. Without this, Android 11+ kernels will reject execution.
* **Recovery path:** If the screen goes entirely black due to an unhandled resolution matrix, disconnect the USB cable, reconnect it, and blindly execute the **Restore Stock Phone Mode** command sequence.



## Tech Stack

- **Expo SDK** 57
- **React Native** 0.86.0
- **Expo Router** ~57.0.4
- **TypeScript** ~6.0.3
- **React** 19.2.3
- **React Native Reanimated** 4.5.0
- **React Native Gesture Handler** ~2.32.0
- **React Native Safe Area Context** ~5.7.0
- **@react-native-vector-icons/ionicons** ^13.1.2
- **pnpm** (package manager)

## Prerequisites

- Node.js (LTS)
- pnpm
- Expo CLI
- EAS CLI (for builds)

## Installation

```bash
pnpm install
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm start` | Start Expo dev server |
| `pnpm android` | Start on Android |
| `pnpm ios` | Start on iOS |
| `pnpm web` | Start on Web |
| `pnpm lint` | Run ESLint |
| `npx tsc --noEmit` | TypeScript type check |
| `npx expo-doctor` | Run Expo diagnostics |

## Project Structure

```
src/
├── app/
│   ├── _layout.tsx          # Root layout (font loading + Stack navigator)
│   ├── search.tsx           # Search screen
│   └── (tabs)/
│       ├── _layout.tsx      # Tab navigator (Home, Explore, Cart, Favorites, Profile)
│       ├── home.tsx         # Home screen with categories, popular products, products list
│       ├── explore.tsx      # Explore screen
│       ├── cart.tsx         # Cart screen
│       ├── favorites.tsx    # Favorites screen
│       └── profile.tsx      # Profile screen
├── components/
│   ├── buttons/
│   │   ├── Button.tsx       # Primary/secondary/outline/text/danger button variants
│   │   └── IconButton.tsx   # Icon-only circular button
│   ├── cards/
│   │   ├── Card.tsx         # Base card wrapper
│   │   ├── ProductCard.tsx  # Product card with image, name, price, rating
│   │   ├── RestaurantCard.tsx
│   │   ├── OrderCard.tsx
│   │   ├── PaymentCard.tsx
│   │   ├── AddressCard.tsx
│   │   ├── ReviewCard.tsx
│   │   ├── ProfileCard.tsx
│   │   └── SearchResultItem.tsx
│   ├── feedback/
│   │   ├── EmptyState.tsx   # Empty state with icon, title, description, action
│   │   ├── ErrorState.tsx   # Error state with retry button
│   │   ├── FullScreenLoader.tsx
│   │   ├── Skeleton.tsx     # Animated skeleton loading
│   │   └── Spinner.tsx      # Loading spinner
│   ├── layout/
│   │   ├── Screen.tsx       # Screen wrapper with SafeAreaView + KeyboardAvoidingView
│   │   ├── Container.tsx
│   │   ├── Stack.tsx
│   │   ├── VStack.tsx
│   │   └── HStack.tsx
│   ├── sections/
│   │   ├── PopularProductsSection.tsx  # Horizontal scrolling popular products
│   │   └── ProductsSection.tsx         # Products by category
│   ├── sliders/
│   │   └── CategorySlider.tsx # Horizontal category chips with sticky first item
│   └── ui/
│       ├── Header.tsx       # App header with user info, location, notifications
│       ├── SearchBar.tsx    # Search input with filter and voice actions
│       └── Chip.tsx         # Category chip/tag component
├── dummy/
│   └── popular.ts           # Dummy product data
└── themes/
    └── theme.ts             # Design tokens (colors, spacing, typography, shadows, etc.)
```

## Theming

The app uses a centralized design token system in `src/themes/theme.ts`:

- `colors` — Primary, secondary, success, warning, danger, info, background, surface, text, border, overlay
- `spacing` — 0-24 scale
- `radius` — none to full
- `typography` — Font families, sizes, line heights, weights
- `shadow` — xs, sm, md, lg elevation presets
- `layout` — Screen padding, card gap, section gap

## Screens

- **Home** — Header, search bar, sticky category slider, popular products, filtered products
- **Explore** — Browse and discover
- **Cart** — Shopping cart
- **Favorites** — Saved items
- **Profile** — User profile
- **Search** — Full search with suggestions, restaurants, and dishes

## CI/CD

### GitHub Actions

| Workflow | File | Triggers |
|----------|------|----------|
| Production CI | `.github/workflows/mobile.yml` | Push/PR to `main`, `temp`, `dev` |
| Dev CI | `.github/workflows/mobile-dev.yml` | Push/PR to `dev`, `temp`, `feature/**`, `fix/**` |

Both workflows run:
- TypeScript type check
- ESLint
- Expo Doctor
- Dependency check (depcheck)
- Android export build

Production workflow also builds an Android AAB via EAS.

Dev workflow builds a prototype APK via EAS for internal testing.

### EAS Build

```bash
# Prototype APK (internal testing)
eas build --platform android --profile prototype

# Production AAB
eas build --platform android --profile production
```

Required secrets:
- `EXPO_TOKEN` — Expo authentication token
- `EAS_TOKEN` — EAS authentication token

## Branch Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready code |
| `temp` | Staging/pre-release |
| `dev` | Development integration |
| `feature/*` | Feature branches |
| `fix/*` | Bug fix branches |


```
Login
   │
   ▼
Verify OTP
   │
   ▼
GET /auth/me
   │
   ▼
role
├── CUSTOMER
│      └── /(tabs)
│
├── RESTAURANT_OWNER
│      └── /(restaurant)
│
├── DELIVERY_PARTNER
│      └── /(driver)
│
└── ADMIN
       └── /(admin)

```
## Router file stru
```md
app/
│
├── (auth)
│
├── (tabs)              // Customer
│   ├── home
│   ├── search
│   ├── cart
│   ├── profile
│   └── ...
│
├── (restaurant)
│   ├── dashboard
│   ├── orders
│   ├── menu
│   ├── analytics
│   ├── earnings
│   └── profile
│
├── (driver)
│   ├── home
│   ├── active-order
│   ├── earnings
│   ├── history
│   └── profile
│
└── (admin)
```

## License

Private

<!--
 pnpm install --node-linker=hoisted --symlink=false 
mklink /J C:\h E:\hungrilla
cd C:\h
npx expo run:android



switch (user.role) {
  case 'CUSTOMER':
    router.replace('/(tabs)');
    break;

  case 'RESTAURANT_OWNER':
    router.replace('/(restaurant)');
    break;

  case 'DELIVERY_PARTNER':
    router.replace('/(driver)');
    break;

  case 'ADMIN':
    router.replace('/(admin)');
    break;
}


Invoice.tsx
        ↓
Generate HTML from the same order data
        ↓
expo-print
        ↓
PDF
        ↓
expo-sharing
        ↓
Download / Share
 Get-Content src\features\payment\hooks\usePayment.ts | Select-Object -Skip 1 -First 267








 import React, { useEffect } from "react";
import { Redirect } from "expo-router";
import { StyleSheet, View, ActivityIndicator } from "react-native";
import { useUserStore } from "@/store/user.store";
import LocationCard from "@/features/location/components/LocationCard";
import { useLocation } from "@/features/location/hooks/useLocation.hook";
import { theme } from "@/themes";

const PRIMARY_COLOR: string = theme?.colors?.primary?.[500] ?? "#000000";
const BACKGROUND_COLOR: string = theme?.colors?.background?.primary ?? "#ffffff";

export default function Index(): React.JSX.Element {
  const isHydrated = useUserStore((state) => state.isHydrated);
  // Currently unused below, but kept selected here so the auth gate is easy
  // to re-enable later without re-wiring the store subscription.
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  const { hasPermission, checkPermission } = useLocation();
  console.time("Index Screen");
console.log("Index Render");

useEffect(() => {
  console.time("Permission Check");

  if (isHydrated) {
    checkPermission().then((granted) => {
      console.timeEnd("Permission Check");
      console.log("Permission:", granted);
    });
  }
}, [isHydrated, checkPermission]);

  // Read-only permission probe on every app open (does not prompt).
  useEffect(() => {
    if (isHydrated) {
      void checkPermission();
    }
  }, [isHydrated, checkPermission]);

  // 1. Boot / hydration gate.
  if (!isHydrated) {
    return (
      <View style={[styles.centerWrapper, { backgroundColor: BACKGROUND_COLOR }]}>
        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
      </View>
    );
  }

  // 2. Auth gate redirects unauthenticated users to login.
//  if (!isAuthenticated) {
//     return <Redirect href="/(auth)/login" />;
//   }
 

  // 3. Show the location card only when permission is missing, otherwise home.
  if (!hasPermission) {
    return (
      <View style={[styles.centerWrapper, { backgroundColor: BACKGROUND_COLOR }]}>
        <LocationCard
          address=""
          label="Set Delivery Destination"
          onCurrentLocationPress={async () => { }}
        />
      </View>
    );
  }

  console.log({
  isHydrated,
  hasPermission,
  isAuthenticated,
});

  return <Redirect href="/home" />;
}

const styles = StyleSheet.create({
  centerWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
});

IconKitchen
App Icon Generator
-->