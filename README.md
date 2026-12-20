# DigiMart

DigiMart is a multi-vendor marketplace for digital products such as templates, UI kits,
source code, graphics, e-books, fonts, and audio/video assets. Buyers can discover products,
place orders, and access eligible downloads. Sellers manage listings and sales; admins
moderate products, applications, users, and platform activity.

The application is split into two services:

- `digimartfrontend/`: Next.js App Router, React, TypeScript, Tailwind CSS, Better Auth,
  TanStack Query, and shadcn/ui.
- `digimartbackend/`: Express 5 API, MongoDB native driver, Zod validation, Stripe hosted
  checkout, and Socket.IO for persistent-server deployments.

The API is the source of truth for roles, product availability, order prices, payment state,
dashboard metrics, and download access. Payment success is verified with Stripe; it is never
assumed from a browser redirect. AI recommendations are intentionally deferred and Darwin
remains in preview mode until a model provider is configured in a later phase.
Registration requires an 8-character password with uppercase and lowercase letters, confirms
the password, and accepts an optional profile photo URL.

## Requirements

- Node.js 22.x and npm
- MongoDB (local or MongoDB Atlas)
- A Stripe account and server-side Stripe credentials to enable paid checkout
- Optional Google/GitHub OAuth credentials for social sign-in

## Local setup

Clone the project, then open two terminals from the workspace root.

### 1. Configure and start the backend

```powershell
cd digimartbackend
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

If you already have an `.env`, edit it instead of replacing it. Set
`MONGODB_CLIENT_URL` to your MongoDB connection string.
Set a `BETTER_AUTH_SECRET` of at least 16 characters; it must exactly match the frontend
secret. For local development, the default database name is `DigiMart_DB` and the API listens
on `http://localhost:5000`.

Check `http://localhost:5000/health` for API status. Add Stripe credentials to the backend
environment to enable checkout; without them, paid orders remain unpaid and checkout is
unavailable. For local webhook testing, configure `STRIPE_WEBHOOK_SECRET` using Stripe CLI.
Never put Stripe secret or webhook keys in a `NEXT_PUBLIC_*` variable.

### 2. Configure and start the frontend

In the second terminal, from the workspace root:

```powershell
cd digimartfrontend
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Open `http://localhost:3000`. The Next.js rewrite proxies browser API calls through the
frontend origin to Express. The frontend and backend must use the same MongoDB database name
and `BETTER_AUTH_SECRET`. Keep any existing `.env` file and edit it rather than overwriting it.

### Environment variables

#### Frontend (`digimartfrontend/.env`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_CLIENT_URL` | Yes | MongoDB connection string used by Better Auth. |
| `DATABASE_NAME` | No | Shared database name; defaults to `DigiMart_DB`. |
| `BETTER_AUTH_SECRET` | Yes | Better Auth secret; must match the backend value. Keep private. |
| `BETTER_AUTH_URL` | No | Frontend origin, usually `http://localhost:3000`. |
| `BACKEND_API_URL` | No | Express API base URL for Next.js rewrites, including `/api/v1`; defaults to localhost in development and the configured production API in Vercel. |
| `NEXT_PUBLIC_API_URL` | No | Alternative API-base override used when `BACKEND_API_URL` is unset. |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | No | Optional Better Auth base URL override; browser auth uses the current site origin. |
| `AUTH_ALLOWED_HOSTS` | No | Comma-separated hostnames accepted by Better Auth for nonstandard deployments. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | No | Enable Google sign-in when both are set. |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | No | Enable GitHub sign-in when both are set. |

#### Backend (`digimartbackend/.env`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_CLIENT_URL` | Yes | MongoDB connection string. |
| `DATABASE_NAME` | No | Shared database name; tests use the `_test` suffix. |
| `MONGODB_MAX_POOL_SIZE`, `MONGODB_MIN_POOL_SIZE` | No | MongoDB connection pool limits. |
| `DB_CONNECT_TIMEOUT_MS` | No | Maximum wait for a MongoDB connection. |
| `BETTER_AUTH_SECRET` | Yes | Must match the frontend secret; used to verify sessions and signed downloads. |
| `BETTER_AUTH_URL`, `FRONTEND_URL` | No | Frontend origin used for auth/CORS and payment return URLs. |
| `PORT`, `NODE_ENV`, `LOG_LEVEL`, `API_PUBLIC_URL` | No | Server port, environment, logging level, and public backend origin used by signed download links. |
| `CORS_ORIGINS` | No | Comma-separated frontend origins allowed to call the API. |
| `AUTH_COOKIE_PREFIX` | No | Better Auth session-cookie prefix; defaults to `better-auth`. |
| `DB_INDEX_SYNC` | No | Creates the designed MongoDB indexes on connection; defaults to enabled. |
| `RATE_LIMIT_MAX`, `RATE_LIMIT_WRITE_MAX` | No | API request and write rate-limit ceilings. |
| `STRIPE_SECRET_KEY` | No | Enables hosted Stripe checkout. Server-only secret. |
| `STRIPE_PUBLISHABLE_KEY` | No | Optional Stripe publishable key; never use for server verification. |
| `STRIPE_WEBHOOK_SECRET` | Recommended in production | Verifies Stripe webhook signatures. |
| `STORAGE_DRIVER`, `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_FORCE_PATH_STYLE` | Deployment-dependent | Private digital-file storage. Configure S3 for serverless deployments; local storage is for development. |
| `IMGBB_API_KEY` | No | Optional image hosting for backend uploads. |
| `MAX_IMAGE_MB`, `MAX_DIGITAL_FILE_MB`, `DOWNLOAD_URL_TTL_SECONDS` | No | Upload and signed-download limits. |

The complete backend template is [`digimartbackend/.env.example`](../digimartbackend/.env.example).
Do not commit either `.env` file or real credentials.

## Development and verification

From `digimartfrontend/`:

```powershell
npm run lint
npm run build
```

From `digimartbackend/`:

```powershell
npm test
```

Backend tests use `NODE_ENV=test` and the `${DATABASE_NAME}_test` database. They create and
clear test collections; do not point test runs at a production database. The suite covers
session verification, role/ownership guards, product filtering, dashboard aggregations,
Stripe checkout verification, and webhook handling.

## Project structure

```text
Assignment B14 PH-10/
├── digimartbackend/
│   ├── src/config/          # Environment validation, database, constants
│   ├── src/middleware/      # Session, role, upload, validation, error handling
│   ├── src/modules/         # Products, orders, Stripe payments, dashboards, etc.
│   ├── src/services/        # Shared backend services
│   ├── src/sockets/         # Authenticated Socket.IO setup
│   └── tests/               # Node test runner + Supertest integration tests
├── digimartfrontend/
│   ├── src/app/             # Next.js routes and role dashboards
│   ├── src/components/      # Shared UI, marketplace, dashboard, and chat components
│   ├── src/hooks/           # Client hooks
│   └── src/lib/             # API client, auth client, and URL helpers
└── docs/                    # API, database, authentication, and roadmap references
```

## Technology

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui,
  Better Auth, TanStack Query, React Hook Form, Zod, Framer Motion, Recharts, Sonner.
- **Backend:** Node.js 22, Express 5, MongoDB 7 native driver, Zod, Pino, Helmet,
  CORS, express-rate-limit, Socket.IO, Stripe SDK, AWS S3-compatible storage support.
- **Testing:** Node.js built-in test runner and Supertest.

## Deployment

The frontend and API are deployed separately. Configure the frontend on Vercel with its
MongoDB/auth environment variables and `BACKEND_API_URL`. Configure the backend with the
same MongoDB database and Better Auth secret, the frontend origin in `CORS_ORIGINS`, Stripe
credentials if payments are enabled, and private S3 storage for durable digital files.
Socket.IO requires a persistent Node server and is disabled on Vercel serverless functions.

- [Configured frontend URL](https://digimart.app)
- [Configured API health URL](https://serverbackenddigimart.vercel.app/health)
- [Vercel deployment documentation](https://vercel.com/docs/deployments)

### Live smoke check (2026-12-20)

- The API health endpoint returned HTTP 200 and MongoDB reported `up`; however, the Vercel
  response reports `environment: development` and `storage: local`. Configure production
  environment settings and private S3 storage before relying on durable uploads/downloads.
- The unauthenticated `/api/v1/auth/me` request correctly returned 401, and an unknown API
  route correctly returned 404.
- Stripe configuration reported enabled and webhook-configured. This confirms configuration
  is present, not that a live charge has been completed; the reported publishable key is in
  Stripe test mode.
- The configured `digimart.app` domain currently redirects to a GoDaddy parked-domain sale
  page. A CORS preflight from that origin is rejected, so the frontend is not currently
  reachable there. Set the real deployed frontend URL in `BETTER_AUTH_URL`, `FRONTEND_URL`,
  and `CORS_ORIGINS` after deployment.

Useful project references: [API](../docs/API.md), [database design](../docs/DATABASE.md),
[authentication](../docs/AUTHENTICATION.md), and [roadmap](../docs/ROADMAP.md).

## Developer details

Contributor information was not provided with this workspace. Complete these fields before
submission rather than using invented identity details:

| Field | Details |
| --- | --- |
| Developer name | Add the project developer's name |
| Student ID | Add the assigned student ID |
| Contact | Add the preferred contact email |
| GitHub | Add the project/developer GitHub URL |
