# kiln

Reference web app: sign up, sign in, keep private notes.
TanStack Start (pages, SSR) + Hono (`/api/*`) + better-auth + Drizzle on Postgres, run by Bun.

## Run it

```bash
mise install          # Bun, from mise.toml
bun install
cp .env.example .env  # then set BETTER_AUTH_SECRET: openssl rand -base64 32
mise run db           # Postgres 18 in OrbStack
mise run migrate
mise run dev          # http://localhost:3000
```

## API

| Route             | Auth    | What it does                                     |
| ----------------- | ------- | ------------------------------------------------ |
| `GET /api/health` | none    | `{"status":"ok"}` once the database answers      |
| `/api/auth/*`     | none    | better-auth: sign-up, sign-in, sign-out, session |
| `GET /api/notes`  | session | your 50 newest notes                             |
| `POST /api/notes` | session | `{"body": "..."}`, 1 to 2000 characters          |

## Test it

```bash
bunx --bun playwright install chromium   # once
mise run check                           # tsc, biome, unit, E2E
```

Unit tests (`src/**/*.test.ts`) call the Hono app in-process against the real database.
E2E tests (`e2e/*.e2e.ts`) drive Chromium through the running app.

**TODO (Neon):** `neon init` pointed `.env`'s `DATABASE_URL` at a Neon branch with no tables, so
`mise run check` fails there. mise's `.env` loading also overrides shell variables. Until the Neon
branch is migrated and set up for tests, run the checks against local Postgres:

```bash
mise run db
export DATABASE_URL=postgres://app:app@localhost:5432/app PATH="$(dirname "$(mise which bun)"):$PATH"
bunx --bun drizzle-kit migrate
bunx --bun tsc --noEmit && bunx --bun biome check . && bun test && bunx --bun playwright test
```

## Run the production image

```bash
docker compose --profile app up --build  # http://localhost:3001
```

Built from `dotfiles/templates/app` with `scripts/new-app.sh`.

## Deploy

| Environment | URL                          | How it deploys                                |
| ----------- | ---------------------------- | --------------------------------------------- |
| staging     | https://kiln-staging.fly.dev | automatically, after CI passes on `main`      |
| production  | https://kiln.smelterlab.com  | Actions → Deploy → Run workflow, then approve |

Migrations run before each deploy (`release_command`); a failed migration stops it.
First-time setup: `bun infra/bootstrap.ts` (idempotent), then the steps it prints.
Set a pasted secret with `infra/set-secret.sh <app> <NAME>` (input hidden).

## Backups

Every Sunday 07:00 UTC, `.github/workflows/backup.yml` runs `bun /app/jobs/backup.js` on
the prod machine: `pg_dump` to the `kiln-backups` bucket (Tigris), 12 weeks kept, row
counts saved next to each dump, check-in to Sentry's cron monitor.

Restore the newest dump into a local database:

```bash
urls=$(fly ssh console -a kiln-prod -C "bun /app/jobs/backup.js --presign-latest")
curl -sfo /tmp/kiln.dump "$(echo "$urls" | jq -r .dump)"
docker compose exec -T db createdb -U app restore_check
docker compose exec -T db pg_restore -U app -d restore_check --no-owner < /tmp/kiln.dump
```

## Add-on: Fly Managed Postgres (later, $4/mo per cluster)

The app only reads `DATABASE_URL`, so moving off Neon is data plus one secret:

1. `fly mpg create --name kiln-db --region iad --plan dev-256 --pg-major-version 18`
2. Copy data: `pg_dump` from Neon, `pg_restore` into the new cluster (`fly mpg proxy` for access).
3. `fly secrets unset DATABASE_URL -a kiln-prod --stage`, then
   `fly mpg attach <cluster-id> -a kiln-prod --hide-connection-string`.
4. Deploy. Repeat with `kiln-staging-db` for staging.
