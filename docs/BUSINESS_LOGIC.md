# Business logic

## Actors and data ownership

- A customer can browse the public catalog and place authenticated orders. Order listing is scoped to the current user. Order details and payment are available to the owner and administrators.
- Administrators can list all orders, manage catalog data and mark paid orders as delivered. The backend enforces the role, even when the frontend hides an action.
- The browser stores the cart and wishlist for convenience. Product availability, order totals, payment and delivery state are authoritative on the server.

See [AuthMiddleware.js](../server/Middleware/AuthMiddleware.js) and [OrderRoutes.js](../server/Routes/OrderRoutes.js).

## Order creation and pricing

`POST /api/orders` accepts a nonempty item list and a complete shipping address. Each item supplies a product ID and a positive integer quantity. Repeated product IDs are aggregated. The backend loads the catalog, checks availability, and snapshots product name, price, image and quantity in the order.

The backend calculates in USD cents. Tax is 10% of the subtotal rounded to the nearest cent. Shipping is $15 through $100, $10 above $100 through $200, $5 above $200 through $300, and $0 above $300. The frontend shows an estimate before order creation. Stock is checked at creation and decremented on successful payment.

## Payment and delivery

- In demo mode new orders use `Demo` and payment is recorded as `SIMULATED`. Other new orders use `Paypal`.
- The real PayPal path validates completed capture, order binding, merchant, currency and amount. [PayPal verification](../server/utils/paypal.js)
- The payment route updates inventory and order status in the same MongoDB transaction. Conditional stock updates guard against overselling. A paid order returns its existing status on repeat requests so inventory is decremented once. Preserve this behavior on retries and failures.
- Delivery requires an admin and a paid order. Repeated delivery calls return the order without resetting its original delivery timestamp. [Order routes](../server/Routes/OrderRoutes.js)

## Demo isolation

Demo startup requires database name `ecommerce_demo`. It seeds sample users, a category and products using insert-on-missing updates. Existing records are preserved. Demo images are served by the API. Smoke tests that create orders or simulate payment write to demo data and can affect remaining stock. [Server startup](../server/server.js) · [Seed implementation](../server/DataImport.js)
