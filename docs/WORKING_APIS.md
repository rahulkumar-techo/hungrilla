# Hungrilla API Documentation

## AUTH API
Base Path: `/api/auth`

### GET `/me`
- **Auth/Middleware:** requireAuth, res
- **Response:** Returns JSON object (success/message/data format)

### POST `/refresh`
- **Auth/Middleware:** res
- **Request Body:** `refreshToken`
- **Response:** Returns JSON object (success/message/data format)

### POST `/logout`
- **Auth/Middleware:** requireAuth, res
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### POST `/otp/request`
- **Auth/Middleware:** res
- **Request Body:** `phone, email, purpose`
- **Response:** Returns JSON object (success/message/data format)

### POST `/otp/verify`
- **Auth/Middleware:** res
- **Request Body:** `otpId, code`
- **Response:** Returns JSON object (success/message/data format)

## CMS API
Base Path: `/api/cms`

### GET `/pages/:slug`
- **Auth/Middleware:** cmsController.getPage
- **Response:** Returns JSON object (success/message/data format)

### GET `/contact/config`
- **Auth/Middleware:** cmsController.getContactConfig
- **Response:** Returns JSON object (success/message/data format)

### POST `/contact/submit`
- **Auth/Middleware:** cmsController.submitContactForm
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### GET `/faqs`
- **Auth/Middleware:** cmsController.getAllFaqs
- **Response:** Returns JSON object (success/message/data format)

### GET `/blogs`
- **Auth/Middleware:** cmsController.getAllBlogs
- **Response:** Returns JSON object (success/message/data format)

### GET `/blogs/:slug`
- **Auth/Middleware:** cmsController.getBlogBySlug
- **Response:** Returns JSON object (success/message/data format)

### PUT `/admin/pages/:slug`
- **Auth/Middleware:** protect, admin, cmsController.updatePage
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### PUT `/admin/contact/config`
- **Auth/Middleware:** protect, admin, cmsController.updateContactConfig
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### GET `/admin/contact/submissions`
- **Auth/Middleware:** protect, admin, cmsController.getContactSubmissions
- **Response:** Returns JSON object (success/message/data format)

### POST `/admin/faqs`
- **Auth/Middleware:** protect, admin, cmsController.createFaq
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### PUT `/admin/faqs/:id`
- **Auth/Middleware:** protect, admin, cmsController.updateFaq
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### DELETE `/admin/faqs/:id`
- **Auth/Middleware:** protect, admin, cmsController.deleteFaq
- **Response:** Returns JSON object (success/message/data format)

### POST `/admin/blogs`
- **Auth/Middleware:** protect, admin, cmsController.createBlog
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### PUT `/admin/blogs/:id`
- **Auth/Middleware:** protect, admin, cmsController.updateBlog
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### DELETE `/admin/blogs/:id`
- **Auth/Middleware:** protect, admin, cmsController.deleteBlog
- **Response:** Returns JSON object (success/message/data format)

## DELIVERY API
Base Path: `/api/delivery-zones`

### GET `/`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### GET `/check/:pinCode`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### POST `/`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Request Body:** `pinCode, charge, areaName`
- **Response:** Returns JSON object (success/message/data format)

### DELETE `/:id`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id/status`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Request Body:** `isActive`
- **Response:** Returns JSON object (success/message/data format)

## MASTERDATA API
Base Path: `/api/master-data`

### GET `/`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### GET `/cities`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### POST `/cities`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Request Body:** `name, state`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/cities/:id`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Request Body:** `isActive, name, state`
- **Response:** Returns JSON object (success/message/data format)

### DELETE `/cities/:id`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Response:** Returns JSON object (success/message/data format)

### GET `/cuisines`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### POST `/cuisines`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Request Body:** `name`
- **Response:** Returns JSON object (success/message/data format)

### DELETE `/cuisines/:id`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Response:** Returns JSON object (success/message/data format)

### GET `/tax-config`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### POST `/tax-config`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Request Body:** `name, percentage, appliesTo`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/tax-config/:id`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Request Body:** `percentage, isActive`
- **Response:** Returns JSON object (success/message/data format)

### DELETE `/tax-config/:id`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Response:** Returns JSON object (success/message/data format)

## MENU API
Base Path: `/api/menu (and /api/categories)`

## OFFERS API
Base Path: `/api/offers (and /api/coupons)`

### GET `/`
- **Auth/Middleware:** requireAuth, res
- **Response:** Returns JSON object (success/message/data format)

### POST `/`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'vendor'
- **Request Body:** `restaurantId, title, description, discountType, discountValue, minOrderAmount, maxDiscount, validFrom, validTo, usageLimit`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'vendor'
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### DELETE `/:id`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'vendor'
- **Response:** Returns JSON object (success/message/data format)

## ORDERS API
Base Path: `/api/orders`

### GET `/`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'delivery'
- **Response:** Returns JSON object (success/message/data format)

### GET `/vendor/my`
- **Auth/Middleware:** requireAuth, requireRole('vendor'
- **Response:** Returns JSON object (success/message/data format)

### GET `/user/:userId`
- **Auth/Middleware:** requireAuth, res
- **Response:** Returns JSON object (success/message/data format)

### GET `/partner/:partnerId`
- **Auth/Middleware:** requireAuth, res
- **Response:** Returns JSON object (success/message/data format)

### POST `/` (problem Customer also getting all orders)❌
- **Auth/Middleware:** requireAuth, requireRole('customer', 'admin'
- **Request Body:** `JSON Object (see source)`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id/status`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'delivery', 'vendor'
- **Request Body:** `status`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id/eta`
- **Auth/Middleware:** requireAuth, requireRole('admin'
- **Request Body:** `estimatedReadyAt, preparingStartedAt, etaExtensionsCount`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id/payment`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'delivery'
- **Request Body:** `status`
- **Response:** Returns JSON object (success/message/data format)

### POST `/:id/delivery-verification/request`
- **Auth/Middleware:** requireAuth, requireRole('delivery'
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### POST `/:id/delivery-verification/confirm`
- **Auth/Middleware:** requireAuth, requireRole('delivery'
- **Request Body:** `code`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id/assign`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'delivery', 'vendor'
- **Request Body:** `partnerId, partnerName`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id/unassign`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'delivery', 'vendor'
- **Request Body:** `partnerId`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id/location`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'delivery'
- **Request Body:** `lat, lng, updatedAt`
- **Response:** Returns JSON object (success/message/data format)

### GET `/:id/tracking-route`
- **Auth/Middleware:** requireAuth, res
- **Response:** Returns JSON object (success/message/data format)

### POST `/:id/delivery-verification/request`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'delivery'
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### POST `/:id/delivery-verification/confirm`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'delivery'
- **Request Body:** `code`
- **Response:** Returns JSON object (success/message/data format)

## PAYMENTS API
Base Path: `/api/payments`

### POST `/razorpay/quote`
- **Auth/Middleware:** requireAuth, requireRole('customer', 'admin'
- **Request Body:** `items`
- **Response:** Returns JSON object (success/message/data format)

### POST `/razorpay/create-order`
- **Auth/Middleware:** requireAuth, requireRole('customer', 'admin'
- **Request Body:** `items, receipt`
- **Response:** Returns JSON object (success/message/data format)

### POST `/razorpay/verify`
- **Auth/Middleware:** requireAuth, requireRole('customer', 'admin'
- **Request Body:** `razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id`
- **Response:** Returns JSON object (success/message/data format)

## RESTAURANTS API
Base Path: `/api/restaurants`

### GET `/`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### GET `/all`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### GET `/my`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### GET `/:id`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### GET `/:id/menu`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### POST `/`
- **Auth/Middleware:** requireAuth, res
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id`
- **Auth/Middleware:** requireAuth, res
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id/toggle`
- **Auth/Middleware:** requireAuth, res
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### GET `/:id/reviews`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### POST `/:id/reviews`
- **Auth/Middleware:** requireAuth, res
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

## USERS API
Base Path: `/api/users`

### GET `/`
- **Auth/Middleware:** requireAuth, requireRole('admin', 'vendor'
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id/location`
- **Auth/Middleware:** requireAuth, res
- **Request Body:** `lat, lng, updatedAt`
- **Response:** Returns JSON object (success/message/data format)

### GET `/:id/addresses`
- **Auth/Middleware:** requireAuth, res
- **Response:** Returns JSON object (success/message/data format)

### POST `/:id/addresses`
- **Auth/Middleware:** requireAuth, res
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### DELETE `/:id/addresses/:addressId`
- **Auth/Middleware:** requireAuth, res
- **Response:** Returns JSON object (success/message/data format)

### GET `/:id/favorites`
- **Auth/Middleware:** requireAuth, res
- **Response:** Returns JSON object (success/message/data format)

### POST `/:id/favorites`
- **Auth/Middleware:** requireAuth, res
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### DELETE `/:id/favorites/:restaurantId`
- **Auth/Middleware:** requireAuth, res
- **Response:** Returns JSON object (success/message/data format)

## VENDORS API
Base Path: `/api/vendors`

### POST `/register`
- **Auth/Middleware:** res
- **Request Body:** `name, username, password, phone, email, businessName, legalName, gstNumber, fssaiLicense, panNumber, bankAccount`
- **Response:** Returns JSON object (success/message/data format)

### GET `/`
- **Auth/Middleware:** requireAuth, res
- **Response:** Returns JSON object (success/message/data format)

### GET `/:id`
- **Auth/Middleware:** res
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id/status`
- **Auth/Middleware:** requireAuth, res
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

### PATCH `/:id`
- **Auth/Middleware:** requireAuth, res
- **Request Body:** `None`
- **Response:** Returns JSON object (success/message/data format)

