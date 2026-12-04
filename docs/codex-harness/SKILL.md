---
name: ecommerce-verify
description: Verifies scoped Ecommerce changes with existing React builds, Node syntax checks, and the Docker demo. Use for verification of Customer, Admin, the HTTP API, checkout, payment, or inventory.
---

# Verify Ecommerce

1. Identify affected surfaces. Read only the matching section of `docs/TESTING.md` from the project root. Use `docs/API_CONTRACTS.md` or `docs/BUSINESS_LOGIC.md` for the relevant contract or rule.
2. Run the least expensive relevant checks first. Use Node syntax checks for backend changes, the affected frontend build when dependencies are available, and quiet Compose validation for deployment changes.
3. For the running local demo, run `node docs/codex-harness/check-demo.mjs` from the project root. It sends GET requests to loopback and reports each surface. Build and HTTP status checks do not establish browser interactions.
4. Use the stateful matrix only when the task authorizes demo data changes. Confirm demo isolation before checkout and record any synthetic order created. Use the available browser capability for changes that depend on UI behavior.
5. Report exact checks, results, any sample data created, and remaining gaps.
