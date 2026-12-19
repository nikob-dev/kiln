# kiln

TanStack Start (React, SSR) + Hono for `/api/*` + better-auth (email/password) + Drizzle on Postgres.
Runtime and package manager: Bun, pinned through `mise.toml` / `mise.lock`.

## Rules

- Done means `mise run check` passes. Run it before calling any task complete.
- Money is integer cents. Money-moving writes use a transaction and an idempotency key.
- Never touch production. You may deploy to staging only.

## Layout

- `src/routes/`: pages (TanStack file routes). `src/routes/api/$.ts` hands every `/api/*` request to Hono.
- `src/server/api.ts`: the Hono app. `notes.ts`: note queries. `auth.ts`: better-auth. `db.ts`: Drizzle client. `env.ts`: env validation.
- `src/server/schema.ts`: all tables. `auth-schema.ts` is generated: `bunx auth generate --config src/server/auth.ts --output src/server/auth-schema.ts --adapter drizzle --dialect postgresql`.
- `drizzle/`: generated SQL migrations. Never edit an applied migration; add a new one.
- Pages and `src/lib/` may import from `src/server/` only server functions (`createServerFn`), which the compiler strips. Any other import ships server code to the browser (symptom: `Buffer is not defined` after client-side navigation). Code both sides need goes in `src/lib/` with no server imports.

## Commands

- `mise run db`: start Postgres (OrbStack). On claude-box, Postgres runs natively instead.
- `mise run generate`, then `mise run migrate`: schema change, then apply it.
- `mise run dev`: http://localhost:3000.
- `mise run check`: tsc, biome, unit tests, E2E.

## Testing conventions

- Unit tests: `src/**/*.test.ts`, run by `bun test` (root is `src`, see bunfig.toml). Call Hono routes with `api.request()`.
- E2E: `e2e/*.e2e.ts`, run by Playwright under Bun. Never name them `*.spec.ts`: `bun test` would pick them up.
- Names: `<area>_<action>_<expected_outcome>`. Use unique data per run (random emails), never shared fixtures.
- Tests run on the host against a real Postgres. This project is an exception to "tests run inside Docker":
  Playwright needs a real browser, and CI runs the same `mise run check`.
- Validate input with zod at the edge (route handlers). Fail loudly; never swallow errors.
