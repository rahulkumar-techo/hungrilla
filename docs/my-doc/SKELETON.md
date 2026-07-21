# Skeleton Loading Guidelines

This document defines when and how skeleton loaders should be used throughout the Hungrilla application.

---

## Purpose

Skeletons improve the perceived loading experience by displaying placeholders that closely resemble the final UI while data is being fetched.

**Goal:**
- Prevent empty screens
- Reduce layout shifts
- Improve perceived performance
- Keep the UI feeling responsive

---

# General Rule

> **Only show a skeleton when the user has nothing meaningful to look at yet.**

If content is already visible, keep it visible and display a smaller loading indicator instead.

---

# Decision Flow

```text
Does the screen already have data?

        │
        ├── No
        │
        │    Show Screen Skeleton
        │
        └── Yes
             │
             ├── Pull to Refresh?
             │       ↓
             │    RefreshControl
             │
             ├── Loading More?
             │       ↓
             │    Footer Loader / Bottom Skeleton
             │
             └── Background Refetch?
                     ↓
                Keep Existing UI
```

---

# When to Show Skeletons

## ✅ Initial Screen Load

The screen opens for the first time.

Data has not been loaded yet.

```tsx
if (isLoading) {
  return <HomeSkeleton />;
}
```

Examples

- Home
- Search
- Restaurant Details
- Orders
- Profile

---

## ✅ Empty State While Fetching

If the screen has zero data.

```text
Open Home
↓

Loading...
↓

HomeSkeleton
```

---

# When NOT to Show Skeletons

## ❌ Pull To Refresh

Wrong

```
Skeleton
Skeleton
Skeleton
```

Correct

```
Existing Products

↓

Refresh Spinner
```

---

## ❌ Background Refetch

Keep existing content visible.

```tsx
const { data, isLoading, isFetching } = useQuery(...);

if (isLoading) {
    return <HomeSkeleton />;
}

// During isFetching
// Keep showing data
```

---

## ❌ Pagination

Only show loading at the bottom.

```
Product
Product
Product

Loading...
```

or

```
Product
Product

ProductCardSkeleton
ProductCardSkeleton
```

Never replace the entire screen.

---

# Section Loading

If only one section is loading,
only skeleton that section.

Example

```
Search Bar

Banner

Categories (Loading)

Products
Products
```

Show

```
CategoryChipSkeleton
```

instead of

```
HomeSkeleton
```

---

# Hungrilla Skeleton Components

## Home

```
HomeSkeleton
```

Contains

- Address
- Search Bar
- Banner
- Categories
- Product Grid

---

## Search

```
SearchSkeleton
```

Contains

- Search Bar
- Horizontal Product Cards

---

## Restaurant

```
RestaurantDetailsSkeleton
```

Contains

- Restaurant Header
- Menu Items

---

## Product

```
ProductCardSkeleton
```

Used for

- Home
- Categories
- Favorites
- Offers

---

## Horizontal Product

```
HorizontalProductCardSkeleton
```

Used for

- Search
- Recent Orders
- Wishlist

---

## Banner

```
BannerSkeleton
```

---

## Categories

```
CategoryChipSkeleton
```

---

# Example Usage

## Home

```tsx
const { data, isLoading } = useHome();

if (isLoading) {
    return <HomeSkeleton />;
}

return <Home data={data} />;
```

---

## Search

```tsx
const { data, isLoading } = useSearch(query);

if (isLoading) {
    return <SearchSkeleton />;
}
```

---

## Restaurant

```tsx
const { data, isLoading } = useRestaurant(id);

if (isLoading) {
    return <RestaurantDetailsSkeleton />;
}
```

---

# Thumb Rules

| Situation | Show |
|------------|------|
| First screen open | ✅ Screen Skeleton |
| No data available | ✅ Screen Skeleton |
| Pull to refresh | ✅ RefreshControl |
| Background refetch | ❌ Keep current UI |
| Pagination | ✅ Footer loader / Bottom Skeleton |
| One section loading | ✅ Section Skeleton |
| Cached data exists | ❌ Keep existing UI |

---

# Best Practices

- Keep skeleton layouts identical to the final UI.
- Avoid layout shifts.
- Reuse skeleton components.
- Don't animate excessively.
- Show skeletons only while waiting for initial data.
- Replace skeletons immediately once data is available.
- Never flash skeletons during refreshes.

---

# Summary

| Data State | UI |
|------------|----|
| Initial Loading | Skeleton |
| Data Loaded | Real Content |
| Refreshing | Existing Content + Refresh Spinner |
| Loading More | Footer Loader / Bottom Skeleton |
| Background Fetch | Existing Content |
| Partial Loading | Section Skeleton |

---

## Golden Rule

> **Skeletons are placeholders for missing content—not replacements for content the user is already viewing.**