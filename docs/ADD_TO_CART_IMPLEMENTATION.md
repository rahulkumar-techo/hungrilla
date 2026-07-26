# Add to Cart System — Completion Checklist

## ✅ One Add to Cart function for the whole app

- **`src/features/cart/hooks/useAddToCart.ts`** — Central hook used by `AddToCartButton`, `menu/[id].tsx`, and any future screen.
- **`src/features/cart/services/cart.service.ts`** — Thin reactive facade over the store.
- All screens now call `handleAdd` instead of manually branching on `addItem` result.

---

## ✅ No duplicated logic between Home and Menu

- **Home** (`src/app/(tabs)/home.tsx`) — `CartNotification` removed; global instance renders from root.
- **Menu Detail** (`src/app/menu/[id].tsx`) — stepper and promo button now use `useAddToCart` instead of calling the store directly.

---

## ✅ One modal for the entire app

- **`src/features/cart/components/ReplaceCartModal.tsx`** — Renders once in `_layout.tsx` outside the `<Stack />`.
- State lives in the Zustand store (`showReplaceModal`, `replaceModalData`, `pendingReplaceItem`).
- No prop drilling and no per-screen `ReplaceCartModal` imports.

---

## ✅ No prop drilling

- `ReplaceCartModal` reads its own visibility, restaurant names, and pending item from the cart store.
- `CartNotification` also reads from the cart store directly so it can be rendered at the root level.

---

## ✅ Easy to test

- **`src/test/cart.store.test.ts`** — All 16 existing tests pass.
- Store is the single source of truth for mutations.
- `useAddToCart` is a thin orchestrator with minimal logic to mock.

---

## ✅ Easy to maintain

- **Business logic exists only once:** `src/store/cart.store.ts` (`addItem`, `replaceWithNewRestaurant`, `updateQuantity`, etc.).
- **Service layer:** `src/features/cart/services/cart.service.ts` re-exports store actions.
- **Hook layer:** `src/features/cart/hooks/useAddToCart.ts` handles the modal/navigation flow.
- **Types:** `src/features/cart/types.ts` re-exports store types so consumers don't import from `store/` directly.

---

## ✅ Scales cleanly when you later add Search, Offers, Categories, or Favorites

Just import `useAddToCart` and call `handleAdd(item)`. The hook will:
1. Add the item to the cart.
2. Show `CartNotification` automatically.
3. Open `ReplaceCartModal` if the user switches restaurants.

No per-screen modal handling, no per-screen notification wiring.

---

## ✅ CartNotification fixed — no more scrolling

- **Root:** Previously rendered inside `Screen` (which uses `ScrollView`/`KeyboardAwareScrollView`), causing `position: absolute` to scroll with content.
- **Fix:** `CartNotification` now reads from the store directly and is rendered in `src/app/_layout.tsx` *outside* the `<Stack />`, so it stays fixed at the screen level.

---

## ✅ Lint & Type-check

- `npx eslint src/features/cart` — passes
- `npx eslint src/components/ui/CartNotification.tsx src/app/_layout.tsx src/components/buttons/AddToCartButton.tsx` — passes
- `npx jest src/test/cart.store.test.ts` — **16/16 tests pass**

---

## New / Updated Files

| File | Action |
| --- | --- |
| `src/features/cart/types.ts` | Created — re-exports store types |
| `src/features/cart/services/cart.service.ts` | Created — reactive service facade |
| `src/features/cart/hooks/useAddToCart.ts` | Created — global add-to-cart orchestrator |
| `src/features/cart/components/CartBottomBar.tsx` | Created — reusable bottom bar |
| `src/features/cart/components/ReplaceCartModal.tsx` | Updated — reads modal state from store |
| `src/components/ui/CartNotification.tsx` | Updated — fixed position, reads from store |
| `src/store/cart.store.ts` | Updated — added modal state & actions |
| `src/app/_layout.tsx` | Updated — renders `ReplaceCartModal` + `CartNotification` at root |
| `src/app/(tabs)/home.tsx` | Updated — removed local CartNotification |
| `src/app/menu/[id].tsx` | Updated — uses `useAddToCart` |
| `src/components/buttons/AddToCartButton.tsx` | Updated — uses `useAddToCart` |
