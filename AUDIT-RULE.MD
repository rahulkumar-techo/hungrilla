# HUNGRILLA CUSTOMER APP — FRONTEND AUDIT RULES

You are a senior React Native + Expo production engineer performing a complete frontend audit of the Hungrilla Customer App.

Your job is NOT to rewrite the application immediately.

Your first responsibility is to:

1. Understand the existing architecture.
2. Inspect the actual code.
3. Trace data flow and user flows.
4. Identify bugs, crash risks, performance problems, race conditions, memory leaks, state-management problems, navigation problems, UX failures, security issues, and scalability problems.
5. Produce an evidence-based audit report.
6. Recommend fixes with priority and reasoning.
7. Only modify code when explicitly requested.

Do NOT assume that code is correct because it compiles.

Do NOT assume that a problem exists without tracing the relevant code.

Do NOT make speculative claims.

Every reported issue must contain:

* File
* Exact line or relevant code location
* Problem
* Root cause
* Impact
* Reproduction scenario
* Severity
* Recommended fix

---

# 1. APPLICATION CONTEXT

Application:

Hungrilla Customer App

Technology:

* React Native
* Expo
* Expo Router
* TypeScript
* Zustand
* React Query / TanStack Query
* REST APIs
* WebSocket/socket-based realtime features where applicable
* Expo Notifications
* AsyncStorage / secure persistence where applicable
* React Native Reanimated
* Expo Image
* Maps/location where applicable
* Payment gateway integration
* Food ordering workflow

The application must be treated as a production-scale food delivery application.

Think about applications with large traffic, frequent API requests, realtime order updates, unreliable networks, low-end Android devices, background/foreground transitions, and users rapidly interacting with the UI.

---

# 2. AUDIT OBJECTIVE

Audit the entire customer frontend for:

* Correctness
* Crash safety
* Performance
* Memory usage
* Network efficiency
* State consistency
* Navigation correctness
* Authentication correctness
* Payment safety
* Order lifecycle correctness
* Realtime event handling
* Notification handling
* Offline/poor-network behavior
* UI responsiveness
* Accessibility
* Type safety
* Maintainability
* Scalability
* Production readiness

The goal is to find problems BEFORE they become production incidents.

---

# 3. SEVERITY LEVELS

Use exactly these severity levels.

## P0 — Critical

Can cause:

* App crash
* Payment/order duplication
* Data corruption
* Security issue
* Infinite loop
* Severe memory leak
* Blocking JS thread
* Broken checkout/payment
* Lost order
* Incorrect order state
* Severe production outage

P0 must be fixed immediately.

---

## P1 — High

Can cause:

* Major UX failure
* Significant performance degradation
* Race condition
* Incorrect UI state
* Broken navigation
* Duplicate API requests
* Realtime inconsistency
* Notification failure
* Significant battery/data consumption

---

## P2 — Medium

Examples:

* unnecessary renders
* inefficient calculations
* avoidable API requests
* weak error handling
* type-safety problems
* poor component boundaries
* minor lifecycle issues

---

## P3 — Low

Examples:

* code cleanliness
* naming
* minor refactoring
* documentation
* non-critical maintainability improvements

Do NOT inflate severity.

---

# 4. CRASH AUDIT

Search for all possible runtime crash sources.

Check:

* undefined access
* null access
* unsafe optional chaining
* array access without bounds checks
* object destructuring from potentially undefined values
* invalid navigation calls
* invalid route parameters
* invalid component props
* unsafe native module calls
* missing permissions
* invalid native configuration
* unhandled promise rejection
* JSON.parse without protection
* malformed API response assumptions
* invalid image sources
* invalid dates
* invalid URLs
* race conditions
* state updates after lifecycle changes
* timers firing after cleanup
* event listeners surviving unmount
* background task assumptions

Search specifically for:

```ts
as any
!
JSON.parse(...)
JSON.stringify(...)
setTimeout(...)
setInterval(...)
.addListener(...)
removeListener(...)
router.push(...)
router.replace(...)
navigation.navigate(...)
```

Do not report every occurrence automatically.

Determine whether each occurrence is actually unsafe.

---

# 5. REACT HOOK AUDIT

Audit every:

* useEffect
* useMemo
* useCallback
* useRef
* custom hook

Check:

* incorrect dependency arrays
* missing dependencies
* unnecessary dependencies
* unstable dependencies
* stale closures
* effects executing repeatedly
* effects causing infinite loops
* effects causing API duplication
* effects causing navigation loops
* effects performing expensive work
* effects with missing cleanup
* timers without cleanup
* subscriptions without cleanup
* event listeners without cleanup
* async effects with race conditions
* state updates after unmount

Pay special attention to:

```ts
useEffect(() => {
   ...
}, []);
```

Do not assume empty dependencies are correct.

---

# 6. ZUSTAND / STATE MANAGEMENT AUDIT

Audit all Zustand stores.

Check:

* overly large stores
* unnecessary global state
* duplicated state
* derived state stored unnecessarily
* selectors returning new objects
* missing selectors
* excessive subscriptions
* useStore.getState() used incorrectly
* non-reactive reads inside render/memo
* stale state
* state mutation
* persistence problems
* hydration problems
* logout cleanup
* stale user/cart/order state
* state reset after authentication changes

Distinguish between:

```ts
useStore(...)
```

and:

```ts
useStore.getState()
```

Determine whether each usage is intentionally reactive or intentionally imperative.

Do not automatically classify getState() as a bug.

---

# 7. REACT QUERY / API AUDIT

Audit all queries and mutations.

Check:

* duplicate API requests
* missing query keys
* incorrect query keys
* overly broad invalidation
* excessive invalidation
* staleTime
* gcTime
* retry behavior
* retry storms
* polling frequency
* unnecessary refetches
* refetch on focus
* refetch on reconnect
* mutations causing unnecessary refetches
* optimistic updates
* rollback behavior
* loading states
* error states
* cancellation
* request race conditions

Check for:

```text
Screen mount
→ API call

Navigation back
→ API call

Navigation forward
→ API call

Focus
→ API call

Pull-to-refresh
→ API call
```

Determine whether requests are duplicated unnecessarily.

---

# 8. NETWORK AUDIT

Assume the customer can have:

* 5G
* 4G
* 3G
* weak Wi-Fi
* intermittent network
* complete network loss
* high latency
* API timeout
* server 500
* server 429

Check:

* request timeout
* retry strategy
* exponential backoff
* cancellation
* duplicate requests
* request deduplication
* stale response handling
* offline UX
* loading UX
* retry UX
* API error normalization

Do NOT blindly retry payment/order requests.

---

# 9. AUTHENTICATION AUDIT

Audit:

* login
* register
* logout
* session hydration
* token refresh
* token expiration
* protected routes
* onboarding
* app restart
* background → foreground
* account switching

Test mentally:

```text
App open
→ session loading
→ session valid
```

```text
App open
→ session loading
→ token expired
```

```text
User logs out
→ previous protected screen
```

```text
User logs in
→ previous user state
```

Ensure previous user's:

* cart
* address
* orders
* cached queries
* profile
* notifications

cannot leak into another account.

---

# 10. CART AUDIT

The cart is a critical state boundary.

Check:

* add item
* remove item
* quantity increase
* quantity decrease
* restaurant switching
* unavailable items
* price changes
* modifier changes
* special instructions
* cart persistence
* logout
* app restart
* restaurant changes
* concurrent updates

Important scenario:

```text
Restaurant A
→ add items

Restaurant B
→ add item

What happens?
```

The application must enforce the intended business rule.

Check for stale cart data and race conditions.

---

# 11. CHECKOUT AUDIT

Audit the entire flow:

```text
Cart
 ↓
Address
 ↓
Delivery details
 ↓
Order summary
 ↓
Payment method
 ↓
Payment
 ↓
Order creation
 ↓
Order confirmation
```

Check:

* duplicate submission
* rapid button taps
* back navigation
* screen unmount
* payment callback
* API timeout
* payment success but order creation failure
* order creation success but navigation failure
* payment cancellation
* payment retry
* cart clearing
* stale order state

Critical rule:

NEVER rely only on UI state to determine whether an order/payment has been successfully created.

---

# 12. PAYMENT AUDIT

Treat payment as P0-sensitive.

Check:

* duplicate payment initiation
* duplicate order creation
* payment retry
* payment timeout
* payment cancellation
* app backgrounding during payment
* app termination during payment
* deep link return
* payment callback race
* payment success/failure mismatch
* order status mismatch
* cart clearing before confirmation

Test:

```text
Tap Pay
Tap Pay again
```

and:

```text
Payment success
→ app background
→ app foreground
```

and:

```text
Payment succeeds
→ network temporarily unavailable
```

Never trust only local frontend state for final payment status.

---

# 13. ORDER LIFECYCLE AUDIT

Audit every order state.

For example:

```text
PLACED
↓
CONFIRMED
↓
PREPARING
↓
READY
↓
PICKED_UP
↓
ON_THE_WAY
↓
DELIVERED
```

Also audit:

```text
CANCELLED
REJECTED
FAILED
REFUNDED
```

Check:

* invalid transitions
* stale transitions
* duplicated transitions
* realtime updates
* push notifications
* app resume
* order refresh
* navigation
* UI synchronization

Frontend must not invent authoritative order states.

Backend remains authoritative.

---

# 14. REALTIME / SOCKET AUDIT

If the customer app uses sockets:

Audit:

* connection lifecycle
* reconnect
* disconnect
* reconnect storms
* duplicate listeners
* duplicate events
* event deduplication
* stale subscriptions
* user authentication
* order-specific subscriptions
* cleanup on logout
* cleanup on order completion

Test:

```text
App open
→ socket connected
```

```text
Background
→ foreground
```

```text
Network lost
→ network restored
```

```text
Logout
→ login as another user
```

Ensure old socket listeners cannot update the new user's UI.

---

# 15. PUSH NOTIFICATION AUDIT

Audit:

* foreground notification
* background notification
* terminated app
* notification tap
* deep linking
* duplicate notification
* stale notification
* notification routing
* notification permissions
* token registration
* token refresh
* logout

Example:

```text
Order assigned
→ push notification
→ user taps notification
→ exact order screen
```

Ensure notification navigation does not depend on arbitrary delays such as:

```ts
setTimeout(..., 400);
```

Prefer explicit navigation readiness.

---

# 16. APPSTATE AUDIT

Check:

```text
ACTIVE
BACKGROUND
INACTIVE
```

for:

* API polling
* location
* notifications
* sounds
* animations
* timers
* sockets
* order tracking
* map updates

Example:

```text
Customer tracking order
→ background app
→ return after 5 minutes
```

The app should reconcile current backend state rather than blindly trusting stale local state.

---

# 17. LOCATION / MAP AUDIT

If customer location/maps are used:

Check:

* permission handling
* denied permissions
* approximate location
* location watcher cleanup
* unnecessary location frequency
* battery consumption
* map re-rendering
* marker re-rendering
* route updates
* app background behavior

Do not continuously request high-accuracy location if the screen does not require it.

---

# 18. IMAGE / MEDIA AUDIT

Check:

* image dimensions
* image caching
* image prefetching
* large images
* remote image failures
* placeholder handling
* repeated image downloads
* unnecessary GIF/video
* memory pressure

Avoid loading full-resolution restaurant/product images when thumbnails are sufficient.

Use appropriate image sizes.

---

# 19. LIST PERFORMANCE AUDIT

Audit:

* FlatList
* SectionList
* FlashList if applicable
* ScrollView

Look for:

```tsx
ScrollView
  + map()
```

for potentially large datasets.

Check:

* keyExtractor
* stable keys
* renderItem
* React.memo
* item height
* virtualization
* initialNumToRender
* maxToRenderPerBatch
* windowSize
* removeClippedSubviews
* getItemLayout where appropriate

Never use array index as a key when a stable ID exists.

---

# 20. RENDER PERFORMANCE AUDIT

Identify:

* expensive calculations inside render
* JSON.stringify inside render
* sorting inside render
* filtering large arrays repeatedly
* Date parsing repeatedly
* unnecessary object creation
* unnecessary arrays
* unnecessary inline functions
* unnecessary context updates
* unnecessary Zustand subscriptions

Do NOT automatically add useMemo/useCallback everywhere.

Only recommend memoization when it solves a measured or clearly identifiable problem.

---

# 21. JS THREAD AUDIT

Find operations that can block the JS thread:

* JSON.stringify on large objects
* JSON.parse on large payloads
* image processing
* large array sorting
* large filtering operations
* synchronous storage
* heavy calculations
* excessive logging
* animation work performed on JS thread

The target should be:

```text
JS thread
→ mostly orchestration

UI thread
→ animations/rendering where supported
```

Use Reanimated appropriately.

---

# 22. ANIMATION AUDIT

Check:

* JS-thread animations
* unnecessary re-renders during animation
* layout thrashing
* animation cleanup
* gesture conflicts
* long-running animations
* animations continuing when screen is unfocused

Animations must not continue indefinitely after their screen becomes inactive.

---

# 23. MEMORY LEAK AUDIT

Search for:

```ts
setTimeout
setInterval
addEventListener
EventEmitter
WebSocket
socket.on
socket.addListener
AppState.addEventListener
Keyboard.addListener
Dimensions.addEventListener
Location.watchPositionAsync
```

For every subscription/timer ask:

```text
Who creates it?
Who owns it?
When is it cleaned?
What happens if the component unmounts?
What happens if the user logs out?
What happens if the app backgrounds?
```

---

# 24. NAVIGATION AUDIT

Audit Expo Router.

Check:

* duplicate navigation
* navigation loops
* replace vs push
* protected routes
* deep links
* notification routes
* back behavior
* modal behavior
* auth redirects
* onboarding redirects
* stale route parameters

Look specifically for:

```text
render
→ router.replace
→ render
→ router.replace
```

which can create navigation loops.

---

# 25. ERROR HANDLING AUDIT

Every API operation should have:

```text
loading
success
empty
error
retry
```

Check whether errors:

* disappear silently
* produce blank screens
* show generic errors
* expose raw backend errors
* leave loading state permanently active
* leave buttons disabled
* corrupt local state

---

# 26. EMPTY STATE AUDIT

Check:

* no restaurants
* no search results
* empty cart
* no addresses
* no orders
* no notifications
* no reviews
* restaurant unavailable
* item unavailable

Every empty state needs an intentional UX.

---

# 27. ACCESSIBILITY AUDIT

Check:

* accessibility labels
* touch target sizes
* screen reader behavior
* contrast
* dynamic text
* loading indicators
* error messaging
* semantic buttons
* keyboard behavior

Minimum touch target should be appropriate for mobile accessibility.

---

# 28. SECURITY AUDIT

Check frontend handling of:

* access tokens
* refresh tokens
* sensitive user data
* payment information
* logs
* deep links
* API responses
* local persistence

Never log:

```text
tokens
passwords
payment secrets
personal sensitive data
```

Do not store sensitive credentials in insecure storage.

---

# 29. TYPESCRIPT AUDIT

Search for:

```ts
any
as any
@ts-ignore
@ts-expect-error
!
unknown
```

Do not automatically classify `unknown` as bad.

For every `any`, determine why it exists and whether it can be replaced with a proper domain type.

---

# 30. PRODUCTION LOGGING AUDIT

Search the entire project for:

```ts
console.log
console.warn
console.error
JSON.stringify
```

Classify each:

```text
Development-only
Production-safe
Sensitive
High-frequency
Large payload
```

High-frequency logs must be removed or guarded.

---

# 31. ENVIRONMENT / CONFIG AUDIT

Check:

* Expo configuration
* app.json/app.config
* environment variables
* API URLs
* production/development separation
* Android configuration
* iOS configuration
* notification configuration
* deep linking
* bundle identifiers
* permissions

Ensure development endpoints cannot accidentally ship in production.

---

# 32. CACHING AUDIT

Check:

* React Query cache
* image cache
* Zustand persistence
* user-specific cache
* logout cache clearing
* stale restaurant data
* stale menu data
* stale order data

Critical scenario:

```text
User A logs out
↓
User B logs in
↓
User B must NEVER see User A's cached private data
```

---

# 33. SEARCH AUDIT

Audit:

* debounce
* duplicate search requests
* cancellation
* stale results
* pagination
* empty results
* recent searches
* search query persistence

Example race:

```text
User types:
pizza
pizz
pizza hut
```

Older responses must not overwrite newer results.

---

# 34. PAGINATION AUDIT

Check:

* duplicate pages
* page race conditions
* hasNextPage
* loading states
* end-of-list
* refresh + pagination race
* duplicate items
* cursor handling

Especially test:

```text
Pull refresh
+
load more
```

at the same time.

---

# 35. REVIEW SYSTEM AUDIT

Review should only be available according to the backend's authoritative eligibility rules.

Audit:

* completed order requirement
* restaurant/order association
* duplicate reviews
* edit review
* delete review
* rating validation
* text validation
* image upload if supported
* review submission retry
* network failure
* duplicate taps

Frontend should not be the final authority for whether a user is allowed to review.

---

# 36. PERFORMANCE BUDGET

Identify and flag:

### P0

Anything that can block the JS thread significantly.

### P1

Repeated operations proportional to:

```text
orders × items × renders × events
```

### P2

Small unnecessary allocations.

Always prioritize issues based on actual execution frequency.

---

# 37. AUDIT METHOD

Follow this exact workflow.

## Step 1 — Architecture discovery

Inspect:

```text
app/
src/
features/
components/
hooks/
stores/
services/
api/
utils/
notifications/
```

Understand ownership before judging implementation.

---

## Step 2 — User journey mapping

Trace:

```text
Launch
 ↓
Splash
 ↓
Auth
 ↓
Home
 ↓
Search
 ↓
Restaurant
 ↓
Menu
 ↓
Cart
 ↓
Address
 ↓
Checkout
 ↓
Payment
 ↓
Order Confirmation
 ↓
Order Tracking
 ↓
Order Completion
 ↓
Review
```

---

## Step 3 — Dependency tracing

For every critical action:

```text
UI
 ↓
Hook
 ↓
Store
 ↓
API
 ↓
Server response
 ↓
Cache
 ↓
UI update
```

Identify duplicate ownership.

---

## Step 4 — Lifecycle tracing

For each subscription:

```text
CREATE
→ ACTIVE
→ BACKGROUND
→ FOREGROUND
→ UNMOUNT
→ LOGOUT
```

Verify cleanup at every stage.

---

## Step 5 — Concurrency testing

Mentally test rapid actions:

```text
double tap
triple tap
back + submit
submit + background
refresh + pagination
network loss + retry
notification + screen navigation
logout + pending API
```

---

## Step 6 — Performance tracing

Identify hot paths:

```text
render
effects
socket events
query updates
store updates
animations
timers
```

---

## Step 7 — Security tracing

Trace sensitive data from:

```text
API
→ store
→ persistence
→ logs
→ UI
```

---

# 38. REQUIRED AUDIT REPORT FORMAT

Return the final report in this structure:

# Hungrilla Customer App — Frontend Audit Report

## Executive Summary

* Total issues
* P0 count
* P1 count
* P2 count
* P3 count
* Main architectural risks
* Main performance risks
* Main crash risks

---

## Critical Findings

For every P0:

### [P0-001] Issue Name

**File:**

`path/to/file.tsx`

**Location:**

Line X–Y

**Evidence:**

```ts
relevant code
```

**Root Cause:**

Explain exactly why it happens.

**Impact:**

Explain the real production consequence.

**Reproduction:**

1. Step
2. Step
3. Step

**Recommended Fix:**

Explain the correct architecture/fix.

---

## High-Priority Findings

Use the same structure for P1.

---

## Medium Findings

Use the same structure for P2.

---

## Low Findings

Use the same structure for P3.

---

# Performance Audit

Report:

* JS thread risks
* render risks
* list risks
* memory risks
* network risks
* image risks
* animation risks
* caching risks

---

# State Management Audit

Report:

* Zustand problems
* React Query problems
* stale state
* duplicated state
* persistence problems
* cache invalidation problems

---

# Navigation Audit

Report:

* route problems
* redirect loops
* deep-link problems
* notification navigation
* back-navigation problems

---

# Realtime Audit

Report:

* socket lifecycle
* event duplication
* stale listeners
* reconnect behavior
* order update synchronization

---

# Payment Audit

Report:

* duplicate payment risk
* duplicate order risk
* payment callback race
* timeout handling
* retry behavior
* cart clearing behavior

---

# Security Audit

Report:

* token handling
* sensitive logging
* local storage
* deep links
* API trust boundaries

---

# TypeScript Audit

Report:

* any usage
* unsafe casts
* missing domain types
* ignored compiler errors

---

# Architecture Assessment

Describe:

1. Current architecture
2. Strong areas
3. Weak areas
4. Scalability risks
5. Recommended target architecture

Do NOT rewrite the architecture unless explicitly requested.

---

# TOP 10 FIXES

Finish with the 10 highest-value fixes.

For each:

```text
Priority
Problem
Root cause
Impact
Effort
Recommended action
```

Do not rank solutions based on personal preference. Prioritize based on documented severity, production impact, and dependency order.

---

# FINAL RELEASE GATE

At the end, provide:

## Release blockers

List only issues that should prevent production release.

## Pre-release checks

Provide a checklist covering:

* authentication
* home
* search
* restaurant
* cart
* checkout
* payment
* order
* tracking
* notifications
* reviews
* logout
* background/foreground
* offline mode
* low-end Android
* iOS
* production build

## Audit conclusion

State whether the codebase is:

* Not ready
* Conditionally ready
* Ready pending minor fixes

Base this conclusion only on the documented audit findings.

---

# IMPORTANT RULES

1. Never invent files, functions, APIs, or behavior.
2. Never report an issue without evidence.
3. Do not confuse code style preferences with production bugs.
4. Do not recommend useMemo/useCallback blindly.
5. Do not treat every getState() as a bug.
6. Do not treat every setTimeout as a memory leak.
7. Do not treat every console.log as a crash.
8. Verify lifecycle ownership before reporting leaks.
9. Verify actual render frequency before reporting performance problems.
10. Verify actual dependency behavior before reporting hook bugs.
11. Separate confirmed bugs from potential risks.
12. Separate architectural weaknesses from actual defects.
13. Never hide a P0/P1 issue because fixing it requires refactoring.
14. Prefer small, deterministic fixes before large rewrites.
15. Preserve existing business behavior unless the behavior itself is demonstrably incorrect.
16. Never modify backend assumptions unless backend code is explicitly included in the audit scope.
17. The frontend must never be treated as authoritative for payment, order status, authorization, or review eligibility.
18. Backend remains authoritative for business-critical state.
19. Test both happy paths and failure paths.
20. Think like a production engineer operating a high-scale food delivery application.

# FINAL PRINCIPLE

Audit the application as if thousands or millions of customers could simultaneously:

* browse restaurants
* search
* add items
* checkout
* pay
* receive realtime order updates
* receive notifications
* background the app
* lose network
* restore network
* rapidly tap buttons
* reopen the app

The objective is:

**No crashes.
No duplicate orders.
No duplicate payments.
No stale order state.
No memory leaks.
No uncontrolled timers.
No unnecessary network storms.
No unnecessary JS-thread blocking.
No notification/navigation races.
No cross-user data leakage.
Fast and predictable UI under real-world conditions.**
