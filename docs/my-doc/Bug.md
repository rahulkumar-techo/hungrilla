# Hungrilla API — known issues and fixes

| Endpoint | Problem | Fix |
|---|---|---|
| `POST /api/orders` | Response returns all orders instead of just the created one | Return only `{ order: <new row> }`, don't reuse the `GET /` serializer |
| `POST /api/orders` | No idempotency — duplicate request = duplicate order | Add `idempotencyKey` or unique constraint on `cartId` |
| `PATCH /orders/:id/payment` | Only `admin, delivery` can cancel — customer can't cancel their own pending order | Add `customer` role, guarded to owner + `status === pending_payment` only |
| `POST /:id/delivery-verification/request` | Defined twice — once `delivery` only, once `admin, delivery` | Delete the duplicate route, keep one role set |
| `POST /:id/delivery-verification/confirm` | Same duplicate-route issue | Delete the duplicate route, keep one role set |
| `POST /razorpay/create-order` (on retry) | Retry creates a new gateway order instead of reusing the pending one | Reopen checkout with the existing `razorpay_order_id` from the `pending_payment` order |
| `POST /razorpay/verify` | Trusting client-reported success alone is risky if this is the only confirmation path | Confirm final state via Razorpay webhook server-side, not just this call |
| `PATCH /orders/:id/status` | Any of `admin, delivery, vendor` can set any status — no state-transition validation shown | Validate allowed transitions server-side (e.g. block `preparing → delivered` skip) |
| `GET /orders/user/:userId` | No visible check that `req.user.id === :userId` (or admin) | Add ownership check so users can't fetch other users' order history |
| `PATCH /orders/:id/eta` | `admin` only — vendor can't update prep ETA for their own order | Add `vendor` role, scoped to their own restaurant's orders |
| `POST /api/orders` role list | `customer, admin` — fine, but no `vendor`/`delivery` block confirmed elsewhere | Just confirm this is intentional (vendors shouldn't place orders) |
| Delivery verification (`request`/`confirm`) | No `customer` visibility into the verification code flow described | Confirm customer app gets the code via a different read endpoint — not shown in doc |