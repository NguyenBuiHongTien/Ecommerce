# HTTP API contracts

Express serves routes under `/api`. Both frontends normally use a relative API path. The backend expects `Authorization: Bearer <token>` on protected operations. Missing or invalid auth and failed admin checks currently return `401`. The error middleware emits `message` and a `stack` field, with the stack suppressed in production. See [AuthMiddleware.js](../server/Middleware/AuthMiddleware.js) and [Errors.js](../server/Middleware/Errors.js).

## Catalog and accounts

| Method and path | Access | Behavior |
| --- | --- | --- |
| `GET /products`, `GET /products/:id` | Public | Catalog list and product detail |
| `GET /products/all`, `POST /products`, `PUT /products/:id`, `DELETE /products/:id` | Admin | Catalog management |
| `POST /products/:id/review` | Authenticated | Submit `rating` and `comment` |
| `GET /categories` | Public | Category list |
| `GET /categories/all`, `GET /categories/:id`, `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id` | Admin | Category management |
| `POST /users/login` | Public | Email and password sign-in |
| `POST /users` | Public | Account registration |
| `POST /users/google/callback` | Public when configured | Verify a Google credential sent in `token` |
| `GET /users/profile`, `PUT /users/profile` | Authenticated | Read and update current profile |
| `GET /users` | Admin | List accounts |
| `POST /upload`, `POST /upload/destroy` | Admin | Cloudinary upload or deletion |
| `GET /config/paypal` | Public | Returns `{ demoMode, clientId }`. `clientId` can be null |

The route sources are in [server/Routes](../server/Routes/). Review them before changing request fields, response shapes or middleware order.

Các endpoint và quyền truy cập của Community và Support được mô tả trong [Community và Support](COMMUNITY_SUPPORT.md).

## Orders

| Method and path | Access | Behavior |
| --- | --- | --- |
| `POST /orders` | Authenticated | Takes `orderItems: [{ product, qty }]` and `shippingAddress: { address, city, postalCode, country }`. Returns the stored order with `201` and server totals. |
| `GET /orders` | Authenticated | Lists the current account's orders. |
| `GET /orders/all` | Admin | Lists all orders and includes user name and email. |
| `GET /orders/:id` | Owner or admin | Returns order detail. Missing or inaccessible orders return `404`. |
| `PUT /orders/:id/pay` | Owner or admin | Accepts PayPal order ID in `id` for real payments. Demo payment uses an empty JSON object. Returns the updated order or its existing paid result. |
| `PUT /orders/:id/delivered` | Admin | Requires a paid order and returns the resulting order. Repeated calls preserve delivery time. |

Invalid order requests can return `400`. Conflicts such as insufficient stock, disabled simulation on a demo order, or an unpaid order being marked delivered can return `409`. Pricing and transitions are documented in [BUSINESS_LOGIC](BUSINESS_LOGIC.md) and implemented in [OrderRoutes.js](../server/Routes/OrderRoutes.js).
