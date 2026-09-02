<div align="center">
  <img src="./assets/expo-icons/icon.png" width="50%" height="50%" alt="Hungrilla Logo" />
  <h1>Hungrilla</h1>
  <p><b>High-performance, modern food discovery & delivery mobile application built with React Native and Expo.</b></p>

  <div>
    <img src="https://img.shields.io/badge/Expo-SDK_57-blue?logo=expo" alt="Expo SDK 57" />
    <img src="https://img.shields.io/badge/React_Native-0.86-61DAFB?logo=react" alt="React Native 0.86" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Reanimated-4.5-99425B" alt="Reanimated 4.5" />
    <img src="https://img.shields.io/badge/License-Private-red" alt="Private License" />
  </div>
</div>

---

## 📱 App Flow

```
                  ┌────────────────────────┐
                  │      Splash Screen     │
                  └───────────┬────────────┘
                              │
                              ▼
                  ┌────────────────────────┐
                  │    Location Check      │
                  └───────────┬────────────┘
                              │
         ┌────────────────────┴────────────────────┐
         ▼                                         ▼
┌──────────────────┐                     ┌──────────────────┐
│   Permission OK  │                     │ Missing Location │
└────────┬─────────┘                     └────────┬─────────┘
         │                                        │
         │                                        ▼
         │                               ┌──────────────────┐
         │                               │  Location Prompt │
         │                               └────────┬─────────┘
         │                                        │
         └────────────────────┬───────────────────┘
                              │
                              ▼
                  ┌────────────────────────┐
                  │   Customer Home Tabs   │
                  │        /(tabs)         │
                  └───────────┬────────────┘
         ┌─────────────┬──────┴──────┬─────────────┐
         ▼             ▼             ▼             ▼
    ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐
    │  Home   │   │ Explore │   │  Cart   │   │ Profile │
    └─────────┘   └─────────┘   └─────────┘   └─────────┘
```

![App Flow Diagram](./assets/flow-doc/hungrilla-app-flow.png)

---

## ⚡ Key Highlights & Architecture

- **Expo Router & File-based Navigation**: Clean tab navigation with central route paths in [`src/constant/routes.ts`](src/constant/routes.ts).
- **High-Performance Rendering**:
  - **FlashList v2**: Recycler-driven smooth lists for menus and offers.
  - **Isolated Animation State**: Deal carousels and levitating elements run without re-rendering parent headers or search bars.
  - **UI-Thread TabBar Visibility**: Single source of truth powered by Reanimated shared values (`tabBarProgress`) running at 60/120 FPS.
- **Gesture-Driven Bottom Sheets**: Instant 1-tap filter sheet using `@gorhom/bottom-sheet` (`BottomSheetModal`).
- **State Management**: Lightweight, selector-optimized Zustand stores for cart, user, favorites, and address state.
- **Data Fetching & Cache**: TanStack React Query v5 for cached API requests and prefetching.
- **Design Tokens**: Standardized design system in [`src/themes/index.ts`](src/themes/index.ts).

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Expo** | `~57.0.18` | Core application framework & tooling |
| **React Native** | `0.86.3` | Mobile framework |
| **React** | `19.2.3` | Core UI library |
| **Expo Router** | `~57.0.17` | File-system based typed navigation |
| **TypeScript** | `~6.0.3` | Type safety and autocompletion |
| **React Native Reanimated** | `~4.5.0` | UI-thread animations & shared values |
| **@shopify/flash-list** | `^2.3.2` | High-performance list recycling |
| **@gorhom/bottom-sheet** | `^5.2.14` | Native gesture-driven bottom sheets |
| **@tanstack/react-query** | `^5.101.2` | Server state management and caching |
| **Zustand** | `^5.0.11` | Client state management (Cart, User, Favorites) |
| **Expo Image** | `~57.0.3` | High-performance image rendering with disk caching |


### For Future Use some Packages are :
| **Display/Hide  Tabs on scroll** | `~1.1.1` |A lightweight, production-ready toolkit for smooth, scroll-driven UI with Reanimated 3.16+ and 4.|
[Click here to visit docs ](https://github.com/dennytosp/react-native-motionify/tree/main)

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (LTS 20+)
- **pnpm** (recommended package manager)
- **Android Studio / Xcode** for emulators or physical device with Expo Go

### Installation

```bash
# Clone repository
git clone https://github.com/rahulkumar-techo/hungrilla.git
cd hungrilla

# Install dependencies
pnpm install
```

### Running Locally

```bash
# Start Expo development server
pnpm start

# Run native Android build (with dev client)
pnpm android
# or: npx expo run:android

# Run native iOS build
pnpm ios
# or: npx expo run:ios
```

---

## 📂 Project Structure

```
hungrilla/
├── assets/                  # App icons, splash screens, animations, sounds
├── dummy/                   # Mock categories, filters, and promo data
├── src/
│   ├── app/                 # Expo Router routes
│   │   ├── _layout.tsx      # Root provider tree (Theme, QueryClient, BottomSheet)
│   │   ├── index.tsx        # Boot and permission gate
│   │   ├── (tabs)/          # Customer main tab navigator
│   │   │   ├── _layout.tsx  # CustomTabBar registration
│   │   │   ├── home.tsx     # Home screen (Hero, Categories, Filters, Menus)
│   │   │   ├── explore.tsx  # Explore & discovery screen
│   │   │   ├── cart.tsx     # Cart & checkout bottom sheet
│   │   │   ├── favorites.tsx# Saved favorite food items
│   │   │   └── profile.tsx  # User profile & account navigation
│   │   ├── menu/[id].tsx    # Food item details & customization
│   │   ├── addresses/       # Address management screens
│   │   └── orders/          # Active & past order management
│   │
│   ├── components/          # Reusable UI component library
│   │   ├── animations/      # Hero banners, promotional carousels
│   │   ├── buttons/         # Base Button, AddToCartButton, IconButton
│   │   ├── cards/           # MenuCard, OrderCard, CurrentOrderCard
│   │   ├── layout/          # Screen (SafeArea, Scroll & BottomSheet slots)
│   │   ├── sections/        # MenusSection with FlashList
│   │   ├── sliders/         # CategorySlider
│   │   ├── tabBar/          # CustomTabBar & TabBarButton (Reanimated)
│   │   └── ui/              # Header, SearchBar, HomeFilterBar, FilterBottomSheet
│   │
│   ├── constant/            # Route constants, dummy data, static configurations
│   ├── features/            # Feature modules (location, menus, order, payment, profile)
│   ├── hooks/               # Reusable hooks (useHideOnScroll, useInvoiceGenerator)
│   ├── store/               # Zustand stores (cart, user, address, favorites)
│   ├── themes/              # Central design tokens (colors, spacing, typography)
│   └── utils/               # Helpers, formatters, and invoice builders
```

---

## 🎨 Design System & Theming

Theme tokens are defined in [`src/themes/index.ts`](src/themes/index.ts):

- **Colors**: Curated palette with primary orange (`theme.colors.primary`), neutrals, surfaces, and functional status colors (success, danger, warning).
- **Typography**: Inter family (`Inter-Regular`, `Inter-Medium`, `Inter-SemiBold`, `Inter-Bold`).
- **Spacing**: Systematic scale from `spacing[1]` (4px) to `spacing[24]` (96px).
- **Radius**: `sm` (4px), `md` (8px), `lg` (12px), `xl` (16px), `2xl` (24px), `full` (9999px).
- **Elevation / Shadows**: Standardized `xs`, `sm`, `md`, `lg` cross-platform shadow styles.

---

## 🧪 Code Quality & Verification

```bash
# TypeScript compiler type check
npx tsc --noEmit

# Run ESLint validation & fixes
pnpm lint

# Run Expo project diagnostics
npx expo-doctor
```

---

## 📱 Useful ADB Commands (Testing & Development)

For testing multi-pane / tablet UI layouts on standard emulators:

```bash
# Switch to Tablet Emulation (16:10 aspect ratio):
adb shell wm size 1280x800 && adb shell wm density 160 && adb shell am force-stop com.android.systemui

# Restore Phone Baseline Settings:
adb shell wm size reset && adb shell wm density reset && adb shell am force-stop com.android.systemui
```

---

## 📄 License

Private and Confidential. All rights reserved.
