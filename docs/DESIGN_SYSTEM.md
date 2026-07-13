# 🎨 Hungrilla — Design System & Theme Guide

> **Android Developer ke liye** — Website ka exact visual language.
> Android app ka design isi theme ko follow karna chahiye.

---

## 🎨 1. COLOR PALETTE

### Primary Colors
| Name | Hex Code | Use |
|---|---|---|
| **Primary Red** | `#EF4444` | Buttons, CTAs, active states, brand color |
| **Primary Dark Red** | `#DC2626` | Button hover states |
| **Primary Light Red** | `#FCA5A5` | Text selection, light accents |
| **Accent Orange** | `#F97316` | Secondary highlights, gradient partner |
| **Success Green** | `#22C55E` | Order confirmed, payment success, live dot |

### Background Colors
| Name | Hex Code | Use |
|---|---|---|
| **App Background** | `#FAFAFA` | Main page background |
| **White** | `#FFFFFF` | Cards, surfaces |
| **Dark Navy** | `#1A1A2E` | Text, dark overlays |
| **Mid Navy** | `#16213E` | Dark gradient |
| **Deep Blue** | `#0F3460` | Dark gradient end |

### Status Colors
| Status | Color | Hex |
|---|---|---|
| Success / Delivered | Green | `#22C55E` |
| Warning / Preparing | Amber | `#F59E0B` |
| Error / Cancelled | Red | `#EF4444` |
| Info / Pending | Blue | `#3B82F6` |
| Live / Connected | Emerald | `#10B981` |

---

## 🌈 2. GRADIENTS

```
Primary Gradient:   #EF4444 → #F97316  (Red to Orange, 135°)
Dark Gradient:      #1A1A2E → #16213E → #0F3460  (Dark hero backgrounds)
Warm Gradient:      #FF6B35 → #F7C948  (Warm accent)
Hero Overlay:       rgba(0,0,0,0.7) → rgba(0,0,0,0.3) → rgba(0,0,0,0.7)
FAB Button:         #EF4444 → #F97316  (135°)
```

### Android Usage
```kotlin
// Primary gradient (button, FAB)
val gradient = GradientDrawable(
    GradientDrawable.Orientation.TL_BR,
    intArrayOf(Color.parseColor("#EF4444"), Color.parseColor("#F97316"))
)
gradient.cornerRadius = dpToPx(50).toFloat()
```

---

## ✍️ 3. TYPOGRAPHY

### Fonts Used on Website
| Font | Role | Android Equivalent |
|---|---|---|
| **Inter** | Body, UI text, buttons | `Roboto` or `Inter` (Google Fonts) |
| **Playfair Display** | Hero headings, section titles | `serif` / `Playfair Display` (Google Fonts) |

### Font Sizes (in SP for Android)
| Element | Web Size | Android SP |
|---|---|---|
| Hero Heading | 56–72px | 32–40sp |
| Section Heading (h2) | 36–48px | 24–28sp |
| Card Title (h3) | 20px | 16–18sp |
| Body Text | 16px | 14–16sp |
| Small / Label | 12–14px | 11–12sp |
| Button Text | 14–18px | 14–16sp |

### Font Weights
| Weight | Use |
|---|---|
| `900 / Black` | Hero titles |
| `700 / Bold` | Headings, CTAs, nav items |
| `600 / SemiBold` | Card titles, labels |
| `400 / Regular` | Body text, descriptions |

---

## 📐 4. SPACING & RADIUS

### Corner Radius
| Name | Value | Android dp | Use |
|---|---|---|---|
| Small | `0.75rem` (12px) | `12dp` | Tags, chips |
| Medium | `1rem` (16px) | `16dp` | Input fields |
| Large | `1.5rem` (24px) | `24dp` | Cards |
| XLarge | `2rem` (32px) | `32dp` | Large cards, panels |
| Full | `9999px` | `999dp` | Buttons, pills, badges |

### Spacing Scale
| Size | Value | Use |
|---|---|---|
| `xs` | 4px | Icon gaps |
| `sm` | 8px | Between related elements |
| `md` | 16px | Card padding |
| `lg` | 24px | Section gaps |
| `xl` | 32px | Large section padding |
| `2xl` | 48px | Page sections |

---

## 🪟 5. ELEVATION & SHADOWS

| Level | CSS Value | Use |
|---|---|---|
| Soft | `0 4px 24px rgba(0,0,0,0.06)` | Default cards |
| Card | `0 8px 32px rgba(0,0,0,0.08)` | Hover cards |
| Elevated | `0 16px 48px rgba(0,0,0,0.12)` | Modals, sheets |
| Glow | `0 0 40px rgba(239,68,68,0.3)` | CTA buttons |

### Android dp equivalents
```xml
<!-- Default card -->
app:cardElevation="4dp"

<!-- Hover / Active card -->
app:cardElevation="8dp"

<!-- Bottom sheet / Modal -->
app:cardElevation="16dp"
```

---

## 🎭 6. GLASS MORPHISM

Website uses glassmorphism on navbar, hero badges, stats bar:
```
background: rgba(255, 255, 255, 0.1)
backdrop-filter: blur(12px)
border: 1px solid rgba(255, 255, 255, 0.15)
```

Android equivalent — use a semi-transparent card over blurred background:
```kotlin
// Semi-transparent card
cardView.alpha = 0.9f
cardView.setCardBackgroundColor(
    Color.argb(230, 255, 255, 255) // ~90% opacity white
)
```

---

## ⚡ 7. ANIMATIONS

| Animation | Duration | Use |
|---|---|---|
| Slide up | 350ms, ease-out | Page transitions, cards appear |
| Fade + Scale | 300ms, ease-out | Modals, dialogs |
| Float | 3s, infinite | Hero food emojis |
| Pulse Glow | 2s, infinite | CTA button glow effect |
| Bell Ring | 600ms | New notification |
| Shimmer | 2s, infinite | Loading skeleton |
| Card Press | 150ms | scale(0.97) on tap |
| Bounce In | 400ms | Cart badge count |
| Marker Pulse | 2s, infinite | Live location dot on map |

### Android Animation Equivalents
```kotlin
// Card press effect
itemView.setOnTouchListener { _, event ->
    when (event.action) {
        MotionEvent.ACTION_DOWN -> itemView.animate().scaleX(0.97f).scaleY(0.97f).setDuration(150).start()
        MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> itemView.animate().scaleX(1f).scaleY(1f).setDuration(150).start()
    }
    false
}

// Slide up entry animation
itemView.translationY = 40f
itemView.alpha = 0f
itemView.animate().translationY(0f).alpha(1f).setDuration(350).setInterpolator(DecelerateInterpolator()).start()
```

---

## 🧩 8. COMPONENT STYLES

### Primary Button
```
Background: Gradient #EF4444 → #F97316
Text: White, Bold, 16sp
Radius: Full (pill shape)
Padding: 14dp vertical, 32dp horizontal
Shadow: 0 6px 20px rgba(239,68,68,0.4)
Hover/Press: scale(0.95)
```

### Card
```
Background: White
Radius: 24dp
Padding: 24dp
Shadow: 4dp elevation
Border: None (shadow only)
Hover: border appears + shadow increases
```

### Input Field
```
Background: White or #F9FAFB
Radius: 16dp
Border: 1.5px #E5E7EB (gray-200)
Focus border: #EF4444 (primary red)
Padding: 12dp vertical, 16dp horizontal
Font size: 16sp (prevent zoom on iOS/Android)
```

### Badge / Chip
```
Background: #FEF2F2 (red-50)
Text: #EF4444 (red-500)
Radius: full
Padding: 4dp × 12dp
Font: 11sp, Bold, UPPERCASE
```

### Toast / Snackbar
```
Background: #1A1A2E (dark navy)
Text: White
Radius: 16dp
Min width: 200dp, Max width: 80% screen
Position: Bottom center, 24dp from bottom
Duration: 3-4 seconds
Progress bar: Red, shrinks left to right
```

---

## 🗺️ 9. MAP STYLING (Delivery Tracking)

- **Map Library (Web):** Leaflet.js with OpenStreetMap
- **Android equivalent:** Google Maps SDK
- **Customer marker:** Red pin 📍 (pulsing animation)
- **Delivery marker:** Green/Orange bike icon 🚴
- **Route line:** Red dashed line between restaurant → customer
- **Live pulse:** 2s infinite pulse ring on delivery marker

---

## 📱 10. BOTTOM NAVIGATION (Mobile)

```
Background: rgba(255,255,255,0.97) + blur(16px)
Border top: 1px rgba(0,0,0,0.07)
Height: ~60dp + safe area bottom
Icons: 24dp
Active color: #EF4444
Inactive color: #9CA3AF (gray-400)
Active icon background: #FEF2F2 (red-50)
Font: 10sp, Bold, UPPERCASE
```

### Customer App Bottom Tabs
| Tab | Icon | Route |
|---|---|---|
| Home | 🏠 | / |
| Restaurants | 🏪 | /restaurants |
| Menu | 🍔 | /menu |
| Orders | 📦 | /orders |
| Profile | 👤 | /profile |

### Delivery App Bottom Tabs
| Tab | Icon |
|---|---|
| Available | 📋 |
| My Orders | 🚴 |
| Earnings | 💰 |
| Profile | 👤 |

---

## 🔔 11. STATUS BADGE COLORS

Used throughout the app for order status:

| Order Status | Background | Text | Color |
|---|---|---|---|
| `placed` | Blue-50 | Blue-700 | `#EFF6FF` / `#1D4ED8` |
| `confirmed` | Indigo-50 | Indigo-700 | `#EEF2FF` / `#4338CA` |
| `preparing` | Amber-50 | Amber-700 | `#FFFBEB` / `#B45309` |
| `ready` | Purple-50 | Purple-700 | `#F5F3FF` / `#6D28D9` |
| `out_for_delivery` | Blue-50 | Blue-700 | `#EFF6FF` / `#1D4ED8` |
| `delivered` | Green-50 | Green-700 | `#F0FDF4` / `#15803D` |
| `cancelled` | Red-50 | Red-700 | `#FEF2F2` / `#B91C1C` |

| Payment Status | Color |
|---|---|
| `pending` | Amber |
| `paid` | Green |
| `failed` | Red |
| `refunded` | Purple |

---

*Hungrilla Design System — Android Reference v1.0 | July 2026*
