# Testing Ecommerce

Run the smallest check that covers the changed behavior. Use Node.js 22 and the existing lockfiles. Each frontend has its own package directory and dependencies.

## Local verification

From the project root:

```powershell
docker compose config --quiet
node docs/codex-harness/check-demo.mjs
```

The first command validates Compose configuration without printing expanded settings. The second uses GET requests on loopback to check the demo flag, catalog and category response shape, frontend HTML and bundles, and proxy routing. It requires an already-running demo. An unreachable service is a failed check. See the [demo runbook](../README.md) for startup.

| Scope | Relevant checks |
| --- | --- |
| Backend JavaScript | Run `node --check <changed-file>` for each changed file. Add behavior checks for routes or models when the task merits them. |
| Customer or Admin | Run `npm run build` in the affected frontend with dependencies available. For existing matching tests, use `npm test -- --watchAll=false`. |
| Compose or Nginx | Validate Compose, then check frontend routing, static assets, API proxy and backend health on the running demo. |
| UI interactions | Verify the affected view on desktop and mobile as appropriate. Check navigation, focus and relevant loading, empty and error states. |

`npm test` in `server/` is a placeholder. Treat syntax, build, HTTP smoke and browser interactions as distinct levels of evidence. If dependencies or browser access are unavailable, report the missing check with its reason.

## Stateful demo matrix

Use only when the task authorizes changing isolated demo data. Use the demo accounts documented in the [README](../README.md). Keep credentials and returned tokens out of logs and reports.

1. Sign in as a demo customer and create an order with an in-stock product. Verify the API's subtotal-derived tax, shipping and total against [BUSINESS_LOGIC](BUSINESS_LOGIC.md).
2. Confirm the demo payment. Check that the order becomes paid and stock decreases by the ordered quantity.
3. Repeat the same payment request. Confirm the payment timestamp and stock are stable.
4. Sign in as a demo admin. Mark the paid order as delivered and confirm the updated state. If delivery or authorization changed, include the relevant permission and unpaid-order checks on synthetic data.
5. Record the synthetic order ID and any stock movement. Leave existing records and the demo volume intact unless removal is authorized.

Use mocked responses for PayPal verification during local checks unless the task explicitly targets a sandbox PayPal integration. Test credentials and orders belong to that sandbox.
