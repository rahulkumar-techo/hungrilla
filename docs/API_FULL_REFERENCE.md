# Hungrilla — API Review
> **Principal Architect Review** | 9 July 2026

---

## 1. API Design Overview

- **Style:** REST (no GraphQL, no RPC)
- **Format:** JSON (request + response)
- **Auth:** `Authorization: Bearer <token>` header
- **Base URL:** `/api/`
- **Versioning:** None currently
- **Documentation:** No OpenAPI/Swagger spec exists

---

## 2. Endpoint Inventory

### Auth Routes (`/api/auth/`)
| Method | Endpoint | Auth | Roles | Status |
|--------|---------|------|-------|--------|
| POST | /login | None | All | ✅ |
| POST | /signup | None | customer, delivery | ✅ |
| GET | /me | Required | All | ✅ |
| POST | /refresh | None | All | ✅ |
| POST | /logout | Required | All | ✅ |
| POST | /otp/request | None | All | ✅ |
| POST | /otp/verify | None | All | ✅ |

### User Routes (`/api/users/`)
| Method | Endpoint | Auth | Roles | Status |
|--------|---------|------|-------|--------|
| GET | / | Required | admin | ✅ |
| GET | /:id | Required | admin, self | ✅ |
| PATCH | /:id | Required | admin, self | ✅ |
| DELETE | /:id | Required | admin | ⚠️ Exists? Needs check |

### Order Routes (`/api/orders/`)
| Method | Endpoint | Auth | Roles | Status |
|--------|---------|------|-------|--------|
| GET | / | Required | admin, delivery | ✅ |
| GET | /vendor/my | Required | vendor | ✅ |
| GET | /user/:userId | Required | admin, self | ✅ |
| GET | /partner/:partnerId | Required | admin, self | ✅ |
| POST | / | Required | customer, admin | ✅ |
| PATCH | /:id/status | Required | admin, delivery, vendor | ✅ |
| PATCH | /:id/payment | Required | admin, delivery | ✅ |
| PATCH | /:id/assign | Required | admin, delivery, vendor | ✅ |
| PATCH | /:id/unassign | Required | admin, delivery, vendor | ✅ |
| PATCH | /:id/location | Required | admin, delivery | ✅ |
| PATCH | /:id/eta | Required | admin | ✅ |
| GET | /:id/tracking-route | Required | admin, customer, delivery | ✅ |
| POST | /:id/delivery-verification/request | Required | delivery | ✅ |
| POST | /:id/delivery-verification/confirm | Required | delivery | ✅ |

### Restaurant Routes (`/api/restaurants/`)
| Method | Endpoint | Auth | Roles | Status |
|--------|---------|------|-------|--------|
| GET | / | Optional | All | ✅ |
| GET | /all | Optional | admin | ✅ |
| GET | /my | Optional | vendor | ✅ |
| GET | /:id | Optional | All | ✅ |
| GET | /:id/menu | Optional | All | ✅ |
| GET | /:id/reviews | Optional | All | ✅ |
| POST | / | Required | vendor, admin | ✅ |
| PATCH | /:id | Required | vendor, admin | ✅ |
| PATCH | /:id/toggle | Required | vendor, admin | ✅ |
| POST | /:id/reviews | Required | customer | ✅ |

### Menu Routes (`/api/menu/`)
| Method | Endpoint | Auth | Roles | Status |
|--------|---------|------|-------|--------|
| GET | / | Optional | All | ✅ |
| POST | / | Required | admin, vendor | ✅ |
| PATCH | /:id | Required | admin, vendor | ✅ |
| DELETE | /:id | Required | admin, vendor | ✅ |
| PATCH | /:id/stock | Required | admin, vendor | ✅ |

### Vendor Routes (`/api/vendors/`)
| Method | Endpoint | Auth | Roles | Status |
|--------|---------|------|-------|--------|
| POST | /register | None | — | ✅ |
| GET | / | Required | admin, vendor | ✅ |
| GET | /:id | Optional | admin | ✅ |
| PATCH | /:id/status | Required | admin | ✅ |
| PATCH | /:id | Required | admin, vendor | ✅ |

### Offer/Coupon Routes (`/api/offers/`, `/api/coupons/`)
| Method | Endpoint | Auth | Roles | Status |
|--------|---------|------|-------|--------|
| GET | /api/offers | Required | admin, vendor | ✅ |
| POST | /api/offers | Required | admin, vendor | ✅ |
| PATCH | /api/offers/:id | Required | admin, vendor | ✅ |
| DELETE | /api/offers/:id | Required | admin, vendor | ✅ |
| GET | /api/coupons | Optional | All | ✅ |
| POST | /api/coupons | Required | admin, vendor | ✅ |
| POST | /api/coupons/validate | Optional | customer | ⚠️ Missing |

### Payment Routes (`/api/payments/`)
| Method | Endpoint | Auth | Roles | Status |
|--------|---------|------|-------|--------|
| POST | /razorpay/create-order | Required | customer, admin | ✅ |
| POST | /razorpay/verify | Required | customer, admin | ✅ |

### Other Routes
| Route | Status |
|-------|--------|
| /api/delivery-zones | ✅ |
| /api/master-data/cities | ✅ |
| /api/master-data/cuisines | ✅ |
| /api/master-data/tax | ✅ |
| /api/health | ✅ |

---

## 3. Missing Critical Endpoints

| Endpoint | Reason Needed | Priority |
|---------|--------------|---------|
| POST /api/coupons/validate | Validate coupon at checkout | P0 |
| POST /api/orders/:id/cancel | Customer order cancellation | P0 |
| POST /api/payments/razorpay/refund | Refund on cancellation | P1 |
| GET /api/orders/:id | Get single order by ID | P1 |
| GET /api/users/:id/addresses | Get user addresses | P1 |
| POST /api/delivery/register | Delivery partner signup | P1 |
| GET /api/notifications | Get notifications for user | P2 |
| POST /api/support/tickets | Create support ticket | P3 |
| GET /api/admin/analytics/summary | Admin analytics data | P2 |
| POST /api/auth/password/reset-request | Password reset flow | P1 |
| POST /api/auth/password/reset | Apply password reset | P1 |

---

## 4. API Design Issues

### Issue 1: No Input Validation Middleware
Every route does manual validation. Examples:
```js
// auth.js — manual checks
if (normalizedName.length < 2) { ... }
if (normalizedUsername.length < 3) { ... }
if (String(password || '').length < 6) { ... }
```
This is inconsistent and unmaintainable. Recommend `express-validator` or `Joi`.

### Issue 2: Error Handling is Inconsistent
Some routes return `{ message: '...' }`, others return `{ error: '...' }`. No global error handler. Example:
```js
// orders.js — has error detail
res.status(500).json({ message: 'Internal server error', error: error.message });

// restaurants.js — no error detail
res.status(500).json({ message: 'Failed to update restaurant.' });
```
Recommend: Global error handler middleware + standardized error response shape.

### Issue 3: No Request Body Size Limits
No `express.json({ limit: '1mb' })` configured. Large request bodies could cause issues.

### Issue 4: No API Versioning
All routes at `/api/`. Breaking changes require coordinated frontend/backend updates.
Recommend: `/api/v1/` prefix for all routes. Low priority — implement before 1.0 launch.

### Issue 5: Inline Import in restaurants.js
```js
// Line 219-220 of restaurants.js
import { listReviewsByRestaurant, createReview } from '../data/database.js';
import { v4 as uuidv4 } from 'uuid';
```
ESM imports must be at the top of the file. While Node.js may handle this, it is a code quality issue.

### Issue 6: `GET /api/vendors/:id` is Public
Any unauthenticated user can fetch a vendor's details including GST number, PAN, and bank account info. This must be admin-only or restricted.

### Issue 7: Missing GET /api/orders/:id
There is no single-order fetch endpoint. Frontend must fetch all orders and filter. Inefficient.

---

## 5. Response Format Standards

### Current Patterns (Inconsistent)
```json
{ "user": {...} }           // auth.js
{ "orders": [...] }         // orders.js
{ "vendor": {...} }         // vendors.js
{ "restaurants": [...] }    // restaurants.js
{ "message": "..." }        // error responses
{ "success": true }         // some operations
```

### Recommended Standard Response Envelope
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional human-readable message",
  "error": null
}
```

For errors:
```json
{
  "success": false,
  "data": null,
  "message": "What went wrong",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": [...]
  }
}
```

**Priority:** P2 — Implement as part of API cleanup sprint.

---

## 6. Socket.IO API

### Events (Server → Client)
| Event | Payload | Trigger |
|-------|---------|---------|
| order:updated | { eventType, message, order, timestamp } | Any order state change |

### Events (Client → Server)
| Event | Payload | Permission |
|-------|---------|-----------|
| delivery:location | { orderId, location: {lat, lng} } | delivery role only |

### Socket Rooms
| Room | Members | Events Received |
|------|---------|----------------|
| user:{userId} | Individual user | Their order updates |
| role:admin | All admins | All order events |
| role:delivery | All delivery partners | All order events |
| restaurant:{restaurantId} | Restaurant vendor | Their restaurant's orders |

**Missing:** No `socket.on('disconnect')` cleanup. No presence system.

---

## 7. API Security Assessment

| Issue | Severity | Status |
|-------|---------|--------|
| No rate limiting on /login | CRITICAL | Missing |
| /api/vendors/:id public | HIGH | Bug |
| CORS wildcard on Socket.IO | HIGH | Bug |
| Request size limits | MEDIUM | Missing |
| No API key for admin operations | MEDIUM | Acceptable (JWT) |
| SQL injection via parameterized queries | LOW | OK — mysql2 parameterized |
| XSS prevention | LOW | Express default JSON |

---

## 8. API Collection

A Postman/Insomnia collection exists at `reference/api_collection.json` covering core endpoints. It needs to be updated to include all new endpoints added since Phase 2.

---

## 9. Recommendations

| Action | Priority | Effort |
|--------|---------|--------|
| Add POST /api/orders/:id/cancel | P0 | 8h |
| Add POST /api/coupons/validate | P0 | 6h |
| Add rate limiting to /api/auth/* | P0 | 4h |
| Fix /api/vendors/:id auth | P0 | 1h |
| Add GET /api/orders/:id | P1 | 2h |
| Add global error handler middleware | P1 | 4h |
| Add request body size limit | P1 | 1h |
| Add POST /api/auth/password/reset | P1 | 8h |
| Add input validation middleware | P1 | 16h |
| Standardize response envelope | P2 | 12h |
| Add OpenAPI/Swagger spec | P2 | 16h |
| Update Postman collection | P2 | 4h |

