# Cloudflare Workers Migration

Migrating from Deno Deploy to Cloudflare Workers + Pages Assets, and from Deno tooling to Node/npm.

When finishing work update this document with progress and changes.

DO NOT READ the .env file, it contains secrets that should NEVER be in the claude context.
They are part of the ENV VARs, so you can use them (WITHOUT READING THEM INTO CONTEXT).

## What Needs to Change

### Tooling

| Current                                    | New                                          | Scope            |
| ------------------------------------------ | -------------------------------------------- | ---------------- |
| `deno.json` import map + tasks             | `package.json` deps + scripts                | project root     |
| `deno run -A npm:vite`                     | `vite` (npm script)                          | dev/build        |
| `deno run -A ... src/server/server.ts`     | `wrangler dev`                               | dev              |
| `deployctl deploy`                         | `wrangler deploy`                            | deploy           |
| `jsr:` / `npm:` import prefixes            | bare npm specifiers                          | all server files |
| `tsconfig` with `deno.ns` lib              | `tsconfig.worker.json` with `webworker` lib  | server TS config |

### Backend

| Deno Deploy API                              | Cloudflare Equivalent                                  | Scope                        |
| -------------------------------------------- | ------------------------------------------------------ | ---------------------------- |
| `Deno.serve()`                               | Hono app + `export default { fetch(req, env, ctx) }`  | `server.ts` → `worker.ts`    |
| `Deno.openKv()` / `Deno.Kv`                  | Cloudflare KV namespace binding (`env.FOODIE_KV`)      | `context.ts`, all stores     |
| `Deno.env.get()`                             | `env.VAR_NAME` (passed into handler)                   | `config.ts`                  |
| `@kyeotic/server` (serveStatic, withCors)    | Cloudflare ASSETS binding + Hono CORS middleware       | `server.ts`, static serving  |
| `@kyeotic/server` (createJwtVerifier)        | `jose` npm package                                     | `trpc.ts`                    |
| `@kyeotic/server` (lazy)                     | direct instantiation from `env`                        | `context.ts`                 |
| `@kyeotic/server/kv` (makeSet, listAllValues, etc.) | Cloudflare KV API + new `util/kv.ts` helpers    | all stores                   |
| `@std/encoding`                              | `atob` / `btoa` / `TextEncoder` (web standard)        | server utilities             |
| `@std/assert`                                | inline `throw` or remove                               | server utilities             |
| `@std/http`                                  | Hono                                                   | `server.ts`                  |
| `@std/path`                                  | string ops                                             | server utilities             |
| `@std/ulid`                                  | `@jsr/std__ulid` (already in `package.json`)           | server utilities             |
| `.ts` import extensions                      | no extensions (bundler convention)                     | all server files             |
| Array KV keys                                | colon-delimited string keys                            | all stores                   |

### Frontend

| Current                                    | New                                          | Scope             |
| ------------------------------------------ | -------------------------------------------- | ----------------- |
| Vite outDir `../../dist` (root-level)      | Vite outDir `../../dist/client`              | `vite.config.ts`  |
| Served by backend `serveStatic` middleware | Cloudflare ASSETS binding (`wrangler.jsonc`) | `wrangler.jsonc`  |
| `apiUrl: 'http://localhost:8080'`          | `apiUrl: ''` (relative, via Vite proxy)      | `src/client/config.ts` |

### KV Key Structure Change

Current keys use `makeSet(name)` which produces array-style Deno KV keys.
Cloudflare KV uses string keys:

| Store      | Deno KV key                                 | Cloudflare KV key                              |
| ---------- | ------------------------------------------- | ---------------------------------------------- |
| UserStore  | `['USERS', userId]`                         | `"USERS:${userId}"`                            |
| UserStore  | `['USERNAMES', username]`                   | `"USERNAMES:${username}"`                      |
| UserStore  | `['EX_ID', source, externalId]`             | `"EX_ID:${source}:${externalId}"`              |
| TeamStore  | `['TEAMS', teamId]`                         | `"TEAMS:${teamId}"`                            |
| TeamStore  | `['TEAM_MEMBERS', teamId, userId]`          | `"TEAM_MEMBERS:${teamId}:${userId}"`           |
| TeamStore  | `['USER_TEAMS', userId, teamId]`            | `"USER_TEAMS:${userId}:${teamId}"`             |
| CityStore  | `['CITIES', teamId, cityId]`                | `"CITIES:${teamId}:${cityId}"`                 |
| TagStore   | `['TAGS', teamId, tagId]`                   | `"TAGS:${teamId}:${tagId}"`                    |
| PlaceStore | `['PLACES', teamId, placeId]`               | `"PLACES:${teamId}:${placeId}"`                |
| PlaceStore | `['PLACE_TAGS', tagId, placeId]`            | `"PLACE_TAGS:${tagId}:${placeId}"`             |
| PlaceStore | `['CITY_PLACES', cityId, placeId]`          | `"CITY_PLACES:${cityId}:${placeId}"`           |

List prefix `['CITIES', teamId]` → `.list({ prefix: 'CITIES:teamId:' })` etc.

---

## Phase 1: Cloudflare Project Setup

- [x] Create `wrangler.jsonc` with KV binding and ASSETS config
- [x] Create KV namespace (prod + preview) via `wrangler kv namespace create FOODIE_KV`
- [x] Add env vars to `.env`: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`

**`wrangler.jsonc`:**
```jsonc
{
  "name": "foodie",
  "main": "src/server/worker.ts",
  "compatibility_date": "2025-11-17",
  "assets": {
    "directory": "./dist/client",
    "not_found_handling": "single-page-application",
    "binding": "ASSETS",
    "run_worker_first": true
  },
  "kv_namespaces": [
    {
      "binding": "FOODIE_KV",
      "id": "<prod-namespace-id>",
      "preview_id": "<preview-namespace-id>"
    }
  ],
  "observability": {
    "enabled": true
  }
}
```

Note: `nodejs_compat` is intentionally omitted — server code targets Web APIs only.

---

## Phase 2: Tooling Migration (Deno → Node/npm)

- [x] Add server deps to `package.json`: `hono`, `jose`, `@trpc/server`, `zod`, `date-fns`, `nanoid`, `superjson`, `url-join`, `npm-run-all2`
- [x] Add `wrangler` and `@cloudflare/workers-types` to `package.json` devDependencies
- [x] Update `package.json` scripts:

```json
"scripts": {
  "dev:frontend": "vite",
  "dev:backend": "wrangler dev --remote --var AUTH0_DOMAIN:$VITE_AUTH0_DOMAIN",
  "dev": "npm-run-all --parallel dev:frontend dev:backend",
  "build": "vite build",
  "deploy": "run-s build deploy:worker",
  "deploy:worker": "wrangler deploy",
  "push-secrets": "echo $VITE_AUTH0_DOMAIN | npx wrangler secret put AUTH0_DOMAIN",
  "style": "prettier --write \"src/**/*.{ts,tsx}\"",
  "style:ci": "prettier --check \"src/**/*.{ts,tsx}\""
}
```

- [x] Add `tsconfig.worker.json` for server code:

```json
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ESNext", "WebWorker"],
    "strict": true,
    "noEmit": true,
    "types": ["@cloudflare/workers-types"]
  },
  "include": ["src/server/**/*"]
}
```

- [x] Update root `tsconfig.json` to remove `deno.ns` / `deno.unstable` references (currently clean — just verify it stays that way)
- [ ] Delete `deno.json` — deferred to after Phase 5 data export (needs Deno APIs to read Deno KV)

---

## Phase 3: Frontend Build Setup

- [x] Update `vite.config.ts`: change `build.outDir` from `../../dist` to `../../dist/client`
- [x] Add `/api` proxy to vite dev server config (routes frontend dev requests to `wrangler dev` on :8787)
- [x] Fix `src/client/config.ts`: change `apiUrl` for localhost from `'http://localhost:8080'` to `''` (relative path goes through Vite proxy)

**Updated `vite.config.ts` server block:**
```ts
server: {
  port: 3000,
  proxy: {
    '/api': 'http://localhost:8787',
  },
},
```

**Updated `src/client/config.ts` apiUrl:**
```ts
apiUrl:
  origin.includes('localhost') || origin.includes('http://127.0.0.1')
    ? ''      // relative path — goes through Vite proxy to wrangler dev on :8787
    : origin,
```

---

## Phase 4: Backend Code Migration ✅ COMPLETE

### 4a. `src/server/types.ts` — `WorkerEnv` interface

```ts
export interface WorkerEnv {
  FOODIE_KV: KVNamespace
  ASSETS: Fetcher
  AUTH0_DOMAIN: string
}
```

### 4b. `src/server/util/kv.ts` — Replace Deno KV helpers

Replace `@kyeotic/server/kv` helpers (`makeSet`, `listAllValues`, `batchGet`, `create`, `update`, `put`, `upsert`, `associativeIndex`, `singularIndex`) with Cloudflare KV equivalents:

```ts
export function makeKey(...parts: string[]) {
  return parts.join(':')
}

export async function listAllValues<T>(kv: KVNamespace, prefix: string): Promise<T[]> {
  const list = await kv.list({ prefix })
  const values = await Promise.all(list.keys.map(k => kv.get<T>(k.name, 'json')))
  return values.filter((v): v is T => v !== null)
}

export async function batchGet<T>(kv: KVNamespace, keys: string[]): Promise<T[]> {
  const values = await Promise.all(keys.map(k => kv.get<T>(k, 'json')))
  return values.filter((v): v is T => v !== null)
}

export async function kvCreate<T extends { id: string }>(kv: KVNamespace, key: string, value: T): Promise<T> {
  const existing = await kv.get(key)
  if (existing) throw new Error(`Record already exists: ${key}`)
  await kv.put(key, JSON.stringify(value))
  return value
}

export async function kvPut<T>(kv: KVNamespace, key: string, value: T): Promise<T> {
  await kv.put(key, JSON.stringify(value))
  return value
}

export async function kvUpdate<T>(kv: KVNamespace, key: string, value: T): Promise<T> {
  const existing = await kv.get(key)
  if (!existing) throw new Error(`Record not found: ${key}`)
  await kv.put(key, JSON.stringify(value))
  return value
}

export async function kvDelete(kv: KVNamespace, key: string): Promise<void> {
  await kv.delete(key)
}
```

### 4c. All stores

Each store currently takes `Deno.Kv`; change to accept `KVNamespace`.

Replace array key construction with `makeKey()`. Replace `@kyeotic/server/kv` imports with the new `util/kv` helpers. Remove `.ts` import extensions. Replace `kv.get(key).value` with `kv.get(key, 'json')`.

Atomic transactions have no direct equivalent in Cloudflare KV — replace with sequential operations. Affected locations:

- **UserStore.create** — `kv.atomic().check().set()` + `externalIndex` + `usernameIndex` → sequential puts for each index key
- **UserStore.update** — same pattern
- **UserStore.updateProfile** — `upsert()` → get then put
- **PlaceStore.put** — `kv.atomic()` + `cityIndex` + `tagIndex` → sequential puts/deletes for added/removed index keys
- **TeamStore.addMember** — `kv.atomic()` writing `TEAM_MEMBERS` + `USER_TEAMS` → two sequential puts
- **TeamStore.removeMember** — `kv.atomic()` deleting both → two sequential deletes
- **TeamStore.delete** — atomic delete of team + all member entries → loop of sequential deletes

The `associativeIndex` and `singularIndex` helpers from `@kyeotic/server/kv` are index-diff utilities that compute adds/removes from old→new values. Their logic must be inlined per-store since there is no atomic transaction to attach to.

**Key mapping per store:**

- `CityStore`: `CITIES(teamId, cityId)` → `makeKey('CITIES', teamId, cityId)`; list prefix `makeKey('CITIES', teamId) + ':'`
- `TagStore`: `TAGS(teamId, tagId)` → `makeKey('TAGS', teamId, tagId)`
- `PlaceStore`: `PLACES(teamId, placeId)`, `PLACE_TAGS(tagId, placeId)`, `CITY_PLACES(cityId, placeId)`
- `TeamStore`: `TEAMS(teamId)`, `TEAM_MEMBERS(teamId, userId)`, `USER_TEAMS(userId, teamId)`
- `UserStore`: `USERS(userId)`, `USERNAMES(username)`, `EX_ID(source, externalId)`

### 4d. `src/server/config.ts`

Replace `Deno.env.get()` with `env` parameter:

```ts
// Before
const isDenoDeploy = !!Deno.env.get('DENO_DEPLOYMENT_ID')
export default { ... }

// After — config becomes a function taking env
export function getConfig(env: WorkerEnv) {
  return {
    auth: {
      audience: 'kyeotek',
      issuer: 'https://kyeotek-auth0.kye.dev/',
    },
    // webpush removed or passed via env if still needed
  }
}
```

### 4e. `src/server/trpc.ts` — JWT verification

Replace `@kyeotic/server`'s `createJwtVerifier` with `jose`:

```ts
import { createRemoteJWKSet, jwtVerify } from 'jose'

export function createJwtVerifier(domain: string, audience: string) {
  const JWKS = createRemoteJWKSet(new URL(`https://${domain}/.well-known/jwks.json`))
  return async (authHeader: string) => {
    const token = authHeader.replace(/^Bearer\s+/i, '')
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://${domain}/`,
      audience,
    })
    return payload
  }
}
```

The `verifyJwt` instance must be created per-request from `env.AUTH0_DOMAIN` (or lazily cached). Update `authProcedure` in `trpc.ts` accordingly.

### 4f. `src/server/context.ts`

Replace `lazy()` and `Deno.openKv()` with direct instantiation from `env`:

```ts
// Before
const appContext = lazy(createContext)
export async function createAppContext(opts: FetchCreateContextFnOptions) {
  const inner = await appContext()
  return { ...inner, req: opts.req }
}

// After
export function createAppContext(env: WorkerEnv, req: Request) {
  const kv = env.FOODIE_KV
  const users = new UserStore(kv)
  const cities = new CityStore(kv)
  const teams = new TeamStore(kv, users)
  const tags = new TagStore(kv)
  const places = new PlaceStore(kv)
  return {
    req,
    stores: { users, cities, teams, tags, places },
    verifyJwt: createJwtVerifier(env.AUTH0_DOMAIN, 'kyeotek'),
  }
}

export type Context = ReturnType<typeof createAppContext>
```

### 4g. `src/server/server.ts` → `src/server/worker.ts`

Replace `Deno.serve()` + `serveStatic` with Hono + ASSETS fallthrough:

```ts
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import { router } from './trpc'
import { createAppContext } from './context'
import { cityRouter } from './cities/cityRoutes'
import { placesRouter } from './places/placeRoutes'
import { tagRouter } from './tags/tagRoutes'
import { teamRouter } from './teams/teamRoutes'
import { userRouter } from './users/userRoutes'
import type { WorkerEnv } from './types'

const appRouter = router({
  cities: cityRouter,
  places: placesRouter,
  tags: tagRouter,
  teams: teamRouter,
  users: userRouter,
})

export type AppRouter = typeof appRouter

const app = new Hono<{ Bindings: WorkerEnv }>()

app.use('/api/*', cors())

app.all('/api/*', async (c) => {
  return fetchRequestHandler({
    endpoint: '/api',
    req: c.req.raw,
    router: appRouter,
    createContext: () => createAppContext(c.env, c.req.raw),
  })
})

app.get('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
```

### 4h. Remove `.ts` import extensions

All internal server imports like `import { foo } from './foo.ts'` → `import { foo } from './foo'`.

---

## Phase 5: Data Migration (Deno KV → Cloudflare KV)

- [x] Write `scripts/export-kv.ts` — dumps all entries from Deno KV to JSON with key transformation
- [x] Bulk import into Cloudflare KV via `wrangler kv bulk put`
- [x] Verify data in Cloudflare KV

**Known prefixes to export:** `USERS`, `USERNAMES`, `EX_ID`, `TEAMS`, `TEAM_MEMBERS`, `USER_TEAMS`, `CITIES`, `TAGS`, `PLACES`, `PLACE_TAGS`, `CITY_PLACES`

**Key transform:** array keys like `['PLACES', teamId, placeId]` → `"PLACES:teamId:placeId"`

**To run:**
```sh
# 1. Export from Deno KV (run before deleting deno.json)
deno run -A --unstable-kv scripts/export-kv.ts

# 2. Import into Cloudflare KV
npx wrangler kv bulk put kv-export.json --binding FOODIE_KV --preview false

# 3. Verify a sample
npx wrangler kv key list --binding FOODIE_KV --preview false
```

---

## Phase 6: Local Development ✅ COMPLETE

- [x] `npm run dev:frontend` — Vite on port 3000 with `/api` proxy to :8787
- [x] `npm run dev:backend` — wrangler dev on port 8787

For full local dev with hot reload, run both in parallel:
```sh
npm run dev   # runs both via npm-run-all
```

The Vite proxy forwards `/api` requests to the wrangler dev server, so the frontend dev server at :3000 is the single entry point during development.

---

## Phase 7: Infrastructure / DNS Migration

The current setup uses Deno Deploy. After the worker is deployed and verified:

- [x] Create Cloudflare Workers domain pointing `foodie.kye.dev` (or whatever the current domain is) to the `foodie` worker service
- [x] Reference `../smashdown/infra/` as the Terraform pattern — `cloudflare_account_name` default is `"tim@kye.dev"`
- [x] Look up zone via data source rather than hardcoding zone ID
- [ ] Delete existing conflicting DNS records in the Cloudflare dashboard before applying Terraform (records not in state can't be overwritten by `cloudflare_workers_domain`)

**Terraform files written to `infra/`** (replaced old AWS/Deno Deploy setup):
- `infra/main.tf` — Cloudflare provider, account + zone data sources
- `infra/dns.tf` — `cloudflare_workers_domain` resource binding `foodie.kye.dev` → `foodie` worker
- `infra/vars.tf` — variables with defaults (`cloudflare_account_name`, `zone_name`, `domain_name`, `worker_name`)
- `infra/deploy` — simplified deploy script (no AWS backend; run `terraform init && apply`)

**To apply:**
```sh
# 1. First: manually delete any conflicting DNS records in the Cloudflare dashboard
#    (e.g. existing CNAME for foodie.kye.dev pointing to Deno Deploy)

# 2. Run terraform (reads CLOUDFLARE_API_TOKEN from environment)
cd infra
terraform init
terraform apply
```

---

## Phase 8: Deploy & Cutover

- [ ] `npm run deploy` — builds frontend to `dist/client`, then deploys worker + ASSETS via wrangler
- [ ] Verify tRPC routes work end-to-end
- [ ] Verify Auth0 login/token flow
- [ ] Verify KV reads/writes for all stores
- [ ] Decommission Deno Deploy app
- [ ] Delete `deno.json`

---

## Common Pitfalls

### tRPC client hitting wrong port in dev

**Problem:** `src/client/config.ts` hardcodes `apiUrl` to `http://localhost:8080`. The tRPC client uses this directly, bypassing Vite's `/api` proxy — causing `ERR_CONNECTION_REFUSED` when wrangler dev runs on `:8787`.

**Fix:** Set `apiUrl` to `''` for localhost. This makes tRPC resolve to `/api` (relative), which routes through the Vite dev proxy.

### Atomic transaction replacement

Cloudflare KV has no atomic transaction API. All atomic operations in the stores must become sequential gets + puts. Race conditions during concurrent user creation are low-probability and tolerable given usage patterns.

### `associativeIndex` / `singularIndex` helpers

These helpers from `@kyeotic/server/kv` diff old vs new values and attach set/delete operations to an atomic transaction. With no transaction, inline the diff logic directly in each store's create/update methods.

### `.ts` extensions

Wrangler's bundler does not support `.ts` import extensions. All internal imports must drop the extension.

---

## Key Notes

- **Auth0** — no changes to Auth0 tenant config; JWKS endpoint and redirect URLs are unchanged. Only the JWT verification library changes on the server.
- **PKCE flow** — Auth0 login is entirely client-side. The server only verifies JWTs; no Auth0 client credentials needed on the backend.
- **`VITE_*` env vars** — compile-time only, baked into the JS bundle during `vite build`.
- **`AUTH0_DOMAIN`** — passed to wrangler at dev time via `--var AUTH0_DOMAIN:$VITE_AUTH0_DOMAIN`. In production, set as a Cloudflare Worker secret via `npm run push-secrets`. `auth.audience` and `auth.issuer` are hardcoded in config (not env vars).
- **Cloudflare KV consistency** — eventually consistent; fine for this app's access patterns (team-scoped data, low write frequency).
- **`run_worker_first: true`** — ensures all requests hit the worker before ASSETS. The worker handles `/api/*` and calls `ASSETS.fetch()` for everything else, giving the SPA its 404 → `index.html` fallback.
- **No `nodejs_compat`** — server code uses only Web APIs. Hono and jose are both Worker-native.
- **Data export must run before `deno.json` is deleted** — export script uses Deno APIs to read from Deno KV.
- **`wrangler`** reads `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` from the environment.
