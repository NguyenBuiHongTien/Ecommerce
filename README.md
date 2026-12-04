<h1 align="center">PhoneShop — Ecommerce System (MERN)</h1>

<p align="center">
  A phone store with separate Customer and Admin applications, a shared REST API,<br/>
  and a local Docker Compose demo with simulated payments.
</p>

<p align="center">
  <img alt="Node.js 22" src="https://img.shields.io/badge/Node.js-22-339933?logo=node.js&amp;logoColor=white">
  <img alt="Express 4" src="https://img.shields.io/badge/Express-4.x-000000?logo=express&amp;logoColor=white">
  <img alt="React 17" src="https://img.shields.io/badge/React-17.x-61DAFB?logo=react&amp;logoColor=000">
  <img alt="MongoDB 7" src="https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&amp;logoColor=white">
  <img alt="Docker Compose" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&amp;logoColor=white">
</p>

---

## Overview

PhoneShop consists of three applications:

- **Customer frontend** — The storefront, product comparison, checkout, account, Community, and Support.
- **Admin frontend** — The dashboard, product and category management, customer list, order fulfillment, and Help Desk.
- **Backend** — An Express REST API backed by MongoDB. JWT authentication identifies users, and route middleware enforces ownership and administrator access.

---

## Key Features

- **Shopping** — Search, filter, and sort phones, compare up to three devices, save favorites, and leave product reviews after signing in. Search and filtering run in the storefront after it loads the catalog.
- **Checkout and fulfillment** — The API calculates prices, tax, and shipping and checks stock before creating an order. On payment, a MongoDB transaction records the result and decrements inventory together. Repeated payment requests for an already-paid order leave inventory unchanged.
- **Admin analytics** — View paid order value, weekly order counts, order status, and low-stock products. A four-week moving average estimates order count and paid order value for the current week. Forecasts require eight completed weeks of history with activity in at least four. The dashboard shows historical forecast error alongside the estimate.
- **Community and Support** — Browse public discussions and guides, submit private support tickets, and optionally link an order from your account. Administrators moderate discussions and respond to tickets in Help Desk.
- **Optional integrations** — Google sign-in, PayPal capture verification, and Cloudinary product image uploads.

---

## Interface Demo

### Customer Storefront

#### Storefront Homepage

<p align="center">
  <img src="images/landing_page.png" alt="PhoneShop homepage with the featured hero and links to shopping, account, and support" width="760">
</p>

#### Phone Catalog

<p align="center">
  <img src="images/phone_page.png" alt="Phone catalog with search, filters, and product cards" width="760">
</p>

#### Product Details

<p align="center">
  <img src="images/phone_detail_page.png" alt="Phone product detail with pricing, stock, quantity, and purchase action" width="760">
</p>

#### Shopping Cart

<p align="center">
  <img src="images/user_card_page.png" alt="Shopping cart with quantities and an order summary" width="760">
</p>

#### Customer Sign-In

<p align="center">
  <img src="images/login_page.png" alt="PhoneShop customer sign-in screen" width="760">
</p>

### Community and Support

#### Community

<p align="center">
  <img src="images/community_page.png" alt="Community discussion list with topic and search filters" width="760">
</p>

#### Community Article

<p align="center">
  <img src="images/community_detail_page.png" alt="Illustrated article on the PhoneShop Community" width="760">
</p>

#### Support Center

<p align="center">
  <img src="images/support_page.png" alt="Customer Support page with quick answers and contact options" width="760">
</p>

### Admin Dashboard

#### Admin Sign-In

<p align="center">
  <img src="images/admin_page.png" alt="PhoneShop administrator sign-in screen" width="760">
</p>

#### Dashboard Overview

<p align="center">
  <img src="images/admin_overview.png" alt="Admin dashboard with order metrics, weekly forecasts, and status charts" width="760">
</p>

- [Customer storefront](http://localhost:3000/) — Open the catalog, comparison view, wishlist, cart, or account from the homepage.
- [Community](http://localhost:3000/community) and [Support](http://localhost:3000/support) — Browse public content and access private help after signing in.
- [Admin dashboard](http://localhost:4000/) and [Help Desk](http://localhost:4000/help-desk) — Sign in with the demo administrator account to view analytics, moderation, and support.

---

## Technology Stack

### Backend

- Node.js 22, Express 4, and JavaScript ES modules
- MongoDB 7 in Docker, Mongoose, and replica-set transactions
- JWT, bcryptjs, Google credential verification, PayPal, and Cloudinary

### Frontend

- React 17, Create React App, and React Router DOM 5
- Redux, Redux Thunk, Axios, and React Toastify

### Infrastructure

- Docker Compose for the local demo
- Nginx for static frontend hosting, API proxying, and SPA routing

---

## Directory Structure

```text
Ecommerce/
├── server/
│   ├── config/               # Database connection and Google verification
│   ├── Middleware/           # Authentication, authorization, and errors
│   ├── Models/               # Mongoose schemas
│   ├── Routes/               # Express API routes
│   ├── data/                 # Demo seed inputs
│   ├── utils/                # JWT and PayPal helpers
│   ├── DataImport.js         # Demo data initialization
│   └── server.js             # API entry point
├── Frontend/
│   ├── customer/             # Customer storefront
│   └── admin/                # Admin dashboard
├── docs/                     # Architecture, API, business rules, and testing
├── images/                   # Demo product images
├── docker-compose.yaml
├── nginx.conf
└── README.md
```

---

## System Architecture

```text
Customer React (:3000) → Nginx ┐
                              ├→ Express API (:5000) → MongoDB replica set
Admin React    (:4000) → Nginx ┘
```

Each frontend uses same-origin `/api` requests by default. In Docker, Nginx proxies them to `backend:5000`. In local development, the Create React App proxy points to `127.0.0.1:5000`. Cart and wishlist state are stored in the browser. The API owns orders, payment status, and inventory.

See [Architecture](docs/ARCHITECTURE.md) and [Business Rules](docs/BUSINESS_LOGIC.md) for more detail.

---

## Run the Demo with Docker Compose

Start Docker Desktop with Linux containers enabled. From the repository root, run:

```powershell
docker compose up -d --build --wait
docker compose ps
```

| Service | Address | Demo account |
| --- | --- | --- |
| Customer | [localhost:3000](http://localhost:3000/) | `user@example.com` |
| Admin | [localhost:4000](http://localhost:4000/) | `admin@example.com` |
| API | [localhost:5000/api/products](http://localhost:5000/api/products) | Public catalog |
| MongoDB | Internal Docker network | Database `ecommerce_demo`, replica set `demo` |

Both local demo accounts use password `123456`. Startup seeds missing demo accounts, categories, and products.

### Try the Purchase Flow

1. Sign in to Customer, add an in-stock phone to the cart, enter a shipping address, and place the order.
2. Open the order and select **Simulate payment**. This records payment and updates demo inventory without charging a payment method.
3. Sign in to Admin, open the paid order, and mark it as delivered.

### Add Demo History for Forecasts

Once the Docker demo is running, use PowerShell from the repository root:

```powershell
Get-Content -Raw docs/codex-harness/seed-forecast-demo.js | docker compose exec -T mongo mongosh --quiet --norc ecommerce_demo --file /dev/stdin
```

The [forecast seed script](docs/codex-harness/seed-forecast-demo.js) adds synthetic orders across 12 completed weeks in the local demo database. It skips orders already seeded and leaves inventory unchanged. These orders appear in the demo order list and contribute to dashboard totals. Refresh Admin after seeding.

### Rebuild or Stop the Demo

```powershell
# Rebuild only the frontend you changed
docker compose up -d --no-deps --build customer
docker compose up -d --no-deps --build admin

# Stop the demo and retain its data
docker compose down
```

Nginx serves the built frontend, so React source changes require rebuilding the corresponding image. The `demo-db` volume persists across restarts. Adding `-v` to `docker compose down` removes that volume and its data.

---

## Environment Configuration

### 1. Backend

For host-based development, add `server/.env`. The example assumes a local MongoDB replica set named `demo` is already initialized:

```dotenv
MONGO_URL=mongodb://127.0.0.1:27017/ecommerce_demo?replicaSet=demo&directConnection=true
DEMO_MODE=true
PORT=5000
```

- Demo mode requires the `ecommerce_demo` database. It generates a JWT signing key at startup if `JWT_SECRET` is absent. To retain demo sessions across Docker restarts, supply `DEMO_JWT_SECRET` through the Compose environment.
- Outside demo mode, set `JWT_SECRET` and configure `PAYPAL_ENV`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, and `PAYPAL_MERCHANT_ID` to enable PayPal. Use `sandbox` for integration testing.
- Set `CLOUD_NAME`, `CLOUD_API_KEY`, and `CLOUD_API_SECRET` to enable product image uploads. The Docker demo serves its sample product images locally.

### 2. Frontend

Set `REACT_APP_API_URL` in the relevant app only when the API uses a separate origin. For example, use `http://localhost:5000` without a trailing `/api` path. CRA reads frontend variables at build time, so rebuild when they change.

### 3. Google Sign-In

Set `GOOGLE_CLIENT_ID` in the backend and `REACT_APP_GOOGLE_CLIENT_ID` in Customer to the same OAuth client ID. Register the Customer origin in the Google client settings.

Keep secrets in the backend environment and out of Git. The included Compose configuration is intended for the local demo. Configure backend variables in the deployment environment and frontend variables during the build when enabling integrations elsewhere.

---

## Local Development

Install Node.js 22 and npm. Run a MongoDB replica set reachable from the host and configure `server/.env` as above. The MongoDB service in the included Compose file is available only on its Docker network. Keep ports 3000, 4000, and 5000 free before starting the host processes.

Open three PowerShell terminals at the repository root and run one block in each:

### 1. Backend

```powershell
Set-Location server
npm ci
npm start
```

### 2. Customer

```powershell
Set-Location Frontend/customer
npm ci
$env:PORT = "3000"
npm start
```

### 3. Admin

```powershell
Set-Location Frontend/admin
npm ci
$env:PORT = "4000"
npm start
```

---

## Main API Endpoints

All paths below are relative to `/api`. Protected endpoints use `Authorization: Bearer <token>`.

### Users

- `POST /users` and `POST /users/login` — Registration and sign-in.
- `GET /users/profile` and `PUT /users/profile` — Read or edit the signed-in account.
- `GET /users` — List users as an administrator.
- `POST /users/google/callback` — Verify a Google credential when configured.

### Products and Categories

- `GET /products`, `GET /products/:id`, and `GET /categories` — Public catalog.
- `POST /products/:id/review` — Review a product while signed in.
- Admin routes support product and category CRUD under `/products` and `/categories`.

### Orders

- `POST /orders` and `GET /orders` — Create an order and list your orders.
- `GET /orders/:id` and `PUT /orders/:id/pay` — Read or pay an order as its owner or an administrator.
- `GET /orders/all` and `PUT /orders/:id/delivered` — List all orders and record delivery as an administrator.

### Community, Support, and Integrations

- `/community` — Public discussions, member replies, and admin moderation.
- `/support` — Private tickets, replies, and admin status updates.
- `POST /upload` and `POST /upload/destroy` — Manage product images as an administrator.
- `GET /config/paypal` — Read payment configuration exposed to the storefront.

See [HTTP API Contracts](docs/API_CONTRACTS.md) and [Community and Support](docs/COMMUNITY_SUPPORT.md) for roles, request details, and response behavior.

---

## Useful Scripts and Verification

- **Backend** — `npm start` or `npm run server` starts nodemon. The backend `npm test` script is a placeholder.
- **Customer and Admin** — Run `npm start`, `npm run build`, or `npm test -- --watchAll=false` from the relevant frontend directory. Use the test command when matching tests are present.

From the root, with the Docker demo running:

```powershell
docker compose config --quiet
node docs/codex-harness/check-demo.mjs
```

The smoke check verifies the API, frontend bundles, and API proxy without placing orders. Use the [testing guide](docs/TESTING.md) for interactive and stateful checks. Project-specific Codex guidance is in the [Harness guide](docs/codex-harness/README.md).

### Troubleshooting

- **Docker daemon is unavailable** — Start Docker Desktop and use a terminal that can access its Linux engine.
- **A port is in use** — Check for another process or container using port 3000, 4000, or 5000.
- **The API fails to start** — Run `docker compose logs --tail 80 mongo backend` and inspect the service health in `docker compose ps`.
- **Local payments fail at the database step** — Confirm MongoDB is a replica set with a writable primary.
- **Admin has no forecast** — Seed the demo history and reload Overview. The model uses completed weeks.

---

## Roadmap

- [ ] Publish an OpenAPI specification.
- [ ] Expand automated coverage for backend routes and purchase flows.
- [ ] Add CI for lint, tests, and builds.
- [ ] Add production deployment documentation and structured logging.
