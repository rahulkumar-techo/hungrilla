# 🍔 Hungrilla App - Complete User Flow

```text
Splash
    │
    ▼
Onboarding (First Launch)
    │
    ▼
Authentication
(Login / Register / Guest)
    │
    ▼
Location Permission
    │
    ▼
Choose / Add Address
    │
    ▼
Home
    │
    ├── Search
    ├── Categories
    ├── Restaurants
    ├── Offers
    └── Profile
           │
           ▼
Restaurant Details
           │
           ▼
Menu
           │
           ▼
Add to Cart
           │
           ▼
Cart
           │
           ▼
Checkout
           │
           ▼
Address
           │
           ▼
Payment
           │
           ▼
Place Order
           │
           ▼
Order Tracking
           │
           ▼
Delivered
           │
           ▼
Rate Order
```

### The flow as you described it — a clean, straight-line path with no forks.

#### Pros and cons of this linear flow

`Pros`

- Simple to build and reason about — every screen has exactly one "next"
- Easy to instrument analytics on (a single funnel)
- Predictable for first-time users, low decision fatigue

`Cons`

- No handling for back navigation at any point — especially dangerous between "Place order" and "Payment"
- No payment failure, timeout, or cancellation path
- No distinction between an order that's created vs paid vs confirmed — a single "Place order" step implies these all happen atomically, which they never do with real payment gateways
- No handling for network drops mid-payment (was I charged or not?)
- No retry/resume logic — if the user backs out, do they restart checkout from scratch and risk a duplicate order?
- No idempotency — retrying "place order" could create two orders for one cart


#### The core problem you flagged

- If a user taps "Place order" and then presses back before completing payment, a naive implementation either loses the order or lets the user tap "place order" again and create a duplicate. The fix is to stop treating "place order" as one atomic step and instead treat it as an order state machine, where "Place order" only creates the order in a pending_payment state — payment is a separate, resumable step.

# What changed, and why it matters

- "`Place order" no longer means "charge the card`."
 It means "create an order row with status pending_payment." Payment is a separate step that can be retried, resumed, or abandoned without corrupting anything.

- The app always checks order state on resume, not just on the payment screen. So if the user backs out and later reopens the app, or force-quits mid-payment, the app checks: is there an order in pending_payment? If yes, show "resume payment" instead of letting them start a fresh checkout — this is what stops duplicate orders.

- Idempotency key on order creation. The "place order" API call should be idempotent (e.g., a client-generated idempotency_key per checkout attempt), so even if the request fires twice — bad network, double tap — the backend returns the same order instead of creating two.

- Payment confirmation comes from a webhook, not the client. Never trust "the app says payment succeeded" — a dropped connection right after a successful charge would leave the order stuck as unpaid even though the user was charged. The payment gateway's server-to-server webhook is the source of truth for confirmed.

- Auto-cancel with a timeout. If an order sits in pending_payment for, say, 15–30 minutes with no webhook confirmation, a background job cancels it and releases the cart/inventory hold, so it doesn't block the restaurant's queue or the user's ability to reorder.

- Order status has explicit states, not just "placed" or "not placed":
draft (cart) → pending_payment → confirmed → preparing → out_for_delivery → delivered → rated
plus off-ramps: payment_failed, cancelled, refunded. Each screen in the app reads this status rather than assuming linear progress — that's what makes back/forward navigation safe anywhere in the flow.

- Want me to turn this into a proper backend state-machine spec (API endpoints, DB schema, webhook contract) or a full end-to-end Figma-style screen list?