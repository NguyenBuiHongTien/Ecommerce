# Architecture

## Runtime

| Surface | Entry point | Demo address |
| --- | --- | --- |
| Customer | [App.js](../Frontend/customer/src/App.js) | http://localhost:3000 |
| Admin | [App.js](../Frontend/admin/src/App.js) | http://localhost:4000 |
| HTTP API | [server.js](../server/server.js) | http://localhost:5000/api |
| MongoDB | [Compose service](../docker-compose.yaml) | Internal Compose network |

Customer and Admin use React 17, React Router DOM 5, Redux and Create React App. The browser calls relative `/api` URLs by default, with `REACT_APP_API_URL` available as a build-time override. In Compose, each frontend's Nginx serves its CRA build and proxies `/api/` to `backend:5000`. Client-side routes use the SPA fallback in [nginx.conf](../nginx.conf). The CRA development proxy points to the local API.

The backend is JavaScript ESM on Node.js. Express mounts routes in `server/Routes/` and Mongoose models live in `server/Models/`. Auth middleware resolves bearer JWTs and applies admin permissions. Error handlers produce the HTTP response described in [API_CONTRACTS](API_CONTRACTS.md).

## Data and integrations

- **Customer** holds cart, shipping preferences, wishlist, and session state in the browser. Wishlist is local to the browser. The API owns the stored orders and inventory.
- **Admin** reads and manages products, categories, customers and orders through the same API. Route middleware enforces authorization.
- **MongoDB** runs as a replica set for transactions. Compose persists demo data in its named volume. See [Business logic](BUSINESS_LOGIC.md) for seed and checkout rules.
- **Integrations** include optional Google credential verification, PayPal capture verification and Cloudinary uploads. Environment variables supply credentials. Audit names and configuration shape without opening secret files.

## Change entry points

Start UI tracing at each app's `src/App.js`, then follow screens, components and Redux actions. Start API tracing at `server/server.js`, then follow the mounted route, middleware, and models. The application uses browser-to-HTTP contracts. Electron IPC and Edge Extension architecture would require separate documentation if those surfaces are added.
