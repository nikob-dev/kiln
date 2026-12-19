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

## Run the production image

```bash
docker compose --profile app up --build  # http://localhost:3001
```

Built from `dotfiles/templates/app` with `scripts/new-app.sh`.
