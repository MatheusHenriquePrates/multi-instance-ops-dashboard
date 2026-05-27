# multi-instance-ops-dashboard

A template for an **operations dashboard** that aggregates data from one or more upstream sources behind a BFF (Backend-For-Frontend), with JWT auth, caching, and a Next.js front-end built around Recharts.

The template is intentionally small (~60 source files) and ships with one example domain (a generic ticketing system) wired end-to-end. Replace the domain — keep the architecture.

## What's in the box

```
multi-instance-ops-dashboard/
├── packages/
│   ├── shared/             Shared zod schemas + TypeScript types
│   ├── api-source/         Fastify service that reads from upstream data sources
│   │                       (DB, mocks, external APIs) and serves /v1/*
│   ├── api-bff/            Fastify BFF — auth, caching, fan-out to api-source,
│   │                       Drizzle for user/session state
│   └── web/                Next.js 15 dashboard — KPI cards, charts, tables
├── package.json            pnpm workspace root
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

## Architecture in 60 seconds

```
       browser
         │
         │  fetch /api/...
         ▼
  ┌──────────────────────────┐
  │  Next.js web (packages/  │   Next 15 + React 19 + Recharts + Radix UI
  │  web)                    │
  └─────────┬────────────────┘
            │  fetch BFF_URL/v1/...   (Bearer JWT)
            ▼
  ┌──────────────────────────┐
  │  api-bff (Fastify)       │   JWT auth (argon2 + HS256)
  │  - Validates JWT          │   Redis caching (LRU + TTL)
  │  - Tenant scope           │   Owns user/session/audit tables (Drizzle)
  │  - Aggregates + caches    │
  └─────────┬─┬──────────────┘
            │ │
   reads ───┘ └─── fetch SOURCE_URL/v1/...   (X-API-Key)
   tenant
   state
   (Postgres)        ┌────────────────────────────────┐
                     │  api-source (Fastify)          │
                     │  - Adapters: mocks, DBs, APIs  │
                     │  - Serves /v1/tickets, /v1/...│
                     └────────────────────────────────┘
                                  │
                                  │  reads from upstream
                                  ▼
                          ┌───────────────────────┐
                          │  Postgres / mocks /   │
                          │  external APIs        │
                          └───────────────────────┘
```

Two reasons to split BFF from source:

1. **Different trust levels.** The BFF holds user identity and PII; the source is a thin read-only adapter, ideally deployable closer to (or inside) the data it reads.
2. **Different deploy cadences.** You change UI + BFF every day. You change the source adapters once a quarter.

## Why this template exists

Most "executive dashboard" boilerplates couple the read layer directly to the UI: the front-end speaks SQL through a thin client wrapper. That works until:

- You add a second data source.
- You need server-side caching (Redis) without exposing it to the browser.
- You need to scope every query by tenant *and* by user role.
- You need to swap a data source for a different backend without touching the UI.

The split here — `api-source` (data adapters) → `api-bff` (auth, cache, fan-out) → `web` (presentation) — solves those cases without microservice ceremony. Two Fastify processes + one Next process. All sharing types via `packages/shared`.

## The example domain (tickets)

End-to-end, the template wires up a generic ticketing system:

- `GET /v1/tickets/by_status` — count tickets by status
- `GET /v1/tickets/by_priority` — count tickets by priority
- `GET /v1/tickets/volume` — daily new-tickets timeseries
- `GET /v1/tickets/resolution_time` — daily avg resolution time

The `api-source` serves these from JSON mocks in `packages/api-source/mocks/`. The `api-bff` reshapes/caches them and exposes them at `/v1/dashboards/*`. The web renders KPI cards, a bar chart, and a line chart over them.

Replace this with your real domain — payments, support volume, fleet status, whatever — by changing three files: a route handler in `api-source`, a shape in `packages/shared`, and a page in `web`.

## Quick start

Prerequisites: Node 22+, pnpm, Postgres (for `api-bff`), Redis (for cache).

```bash
git clone https://github.com/MatheusHenriquePrates/multi-instance-ops-dashboard
cd multi-instance-ops-dashboard
pnpm install

# 1. api-source (no DB, just mocks)
cd packages/api-source
cp .env.example .env
pnpm dev                       # http://localhost:4000

# 2. api-bff (needs Postgres + Redis)
cd ../api-bff
cp .env.example .env
# fill DATABASE_URL, REDIS_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, SOURCE_API_KEY
pnpm db:migrate
pnpm db:seed                   # creates a demo tenant + admin
pnpm dev                       # http://localhost:5000

# 3. web
cd ../web
cp .env.example .env.local
pnpm dev                       # http://localhost:3000
```

Login with the seeded credentials (printed by `pnpm db:seed`). The dashboard pulls from `api-bff` which fans out to `api-source` which serves mocks.

## Extending it

Add a new data source adapter:

1. Create `packages/api-source/src/routes/v1/<your-resource>.ts`.
2. Register the route in `packages/api-source/src/server.ts`.
3. Define the response shape in `packages/shared/src/schemas/<your-resource>.ts`.

Add a new BFF endpoint that aggregates / caches:

1. Add `packages/api-bff/src/routes/v1/dashboards.ts` route.
2. Use `cache.ts` helpers — `cacheKey('namespace', ...args)` → `cache.get(...)` → fetch from source → `cache.set(...)`.

Add a new web page:

1. `packages/web/src/app/dashboard/<page>/page.tsx` — uses `lib/api.ts` to call BFF.
2. Add to sidebar in `components/dashboard/sidebar.tsx`.

## What this template is NOT

- **Not a SaaS framework.** No tenancy provisioning, no billing, no admin console.
- **Not opinionated about the data source.** The mocks are JSON files — your `api-source` could read Postgres, BigQuery, Snowflake, REST APIs, anything.
- **Not a UI library.** The components are intentionally plain (Radix primitives + CSS). Drop in your design system if you have one.
- **Not production-ready.** You'll want: structured logging, request tracing, rate limiting, CSP headers, real session management, etc. The bones are here; the polish is yours.

## License

MIT. See [LICENSE](LICENSE).
